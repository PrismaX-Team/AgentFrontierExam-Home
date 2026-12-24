import path from 'node:path';
import {readFile, readdir, realpath, stat} from 'node:fs/promises';
import {parse as parseToml} from 'smol-toml';
import MarkdownIt from 'markdown-it';
// Legacy fixture reader, no longer used by the website build or import CLI.
import {classificationKey as currentKey} from '../../src/data/taxonomy.mjs';
const legacyFields={生命:'Life sciences',生命科学:'Life sciences',Medicine:'Medicine',医学:'Medicine',地球:'Earth science',地球科学:'Earth science',能源:'Energy'};
const classificationKey=(key,k)=>k==='domain'&&Object.hasOwn(legacyFields,key)?legacyFields[key]:currentKey(key,k);

const markdown = new MarkdownIt({html:false});
const inputRoots = ['environment/input', 'environment/data', 'docs/public'];
// These are data tables, rather than task definitions. They are not copied to the portal.
const datasetNames = /^(?:train(?:ing)?|test|queries|development|results?|elemental_reference_energies)(?:[._-]|$)/i;
const privateSegments = /(?:^|\/)(?:tests?|solutions?|authoring|provenance|\.git)(?:\/|$)/i;
const maxDocumentBytes = 2 * 1024 * 1024;
const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

async function exists(file) {
  try {await stat(file);return true;} catch (error) {if (error.code === 'ENOENT') return false;throw error;}
}
function inside(root, file) {
  const relative = path.relative(root,file);
  return relative !== '..' && !relative.startsWith('..'+path.sep) && !path.isAbsolute(relative);
}
async function boundedFile(root, relative) {
  const location = await realpath(path.resolve(root,relative));
  if (!inside(root,location)) throw new Error(`Public document escapes its package: ${relative}`);
  const info = await stat(location);
  if (!info.isFile() || info.size > maxDocumentBytes) throw new Error(`Not a small public document: ${relative}`);
  return readFile(location,'utf8');
}
function plainInline(token) {
  if (!token?.children) return token?.content ?? '';
  return token.children.map(child => ['text','code_inline'].includes(child.type) ? child.content : child.type === 'softbreak' ? ' ' : '').join('');
}
export function markdownExcerpt(source, maxLength = 260) {
  const tokens = markdown.parse(source,{});
  const index = tokens.findIndex(token => token.type === 'paragraph_open' && token.level === 0);
  const text = plainInline(tokens[index+1]).replace(/\s+/g,' ').trim();
  if (text.length <= maxLength) return text;
  const prefix = text.slice(0,maxLength);
  const sentence = Math.max(prefix.lastIndexOf('. '),prefix.lastIndexOf('。'),prefix.lastIndexOf('! '),prefix.lastIndexOf('? '));
  if (sentence > maxLength / 3) return prefix.slice(0,sentence+1);
  return prefix.replace(/\s+\S*$/,'').trimEnd()+'…';
}
function markdownTitle(source) {
  const tokens = markdown.parse(source,{});
  const index = tokens.findIndex(token => token.type === 'heading_open');
  return index < 0 ? '' : plainInline(tokens[index+1]);
}
function readableName(name) {
  if (!/^[a-z0-9_-]+$/.test(name)) return name;
  const text = name.replace(/[_-]+/g,' ');
  return text.charAt(0).toUpperCase()+text.slice(1);
}
function documentLanguage(content) {
  const han = (content.match(/\p{Script=Han}/gu) ?? []).length;
  const latin = (content.match(/[a-zA-Z]/g) ?? []).length;
  return han > latin / 3 ? 'zh' : han ? 'mul' : 'en';
}
function publicMetadata(config) {
  const task = config.task ?? {};
  const environment = config.environment ?? {};
  const limits = {};
  if (config.agent?.timeout_sec != null) limits.timeoutSeconds = config.agent.timeout_sec;
  for (const [source,target] of [['cpus','cpus'],['gpus','gpus'],['memory_mb','memoryMiB'],['storage_mb','storageMiB']]) {
    if (environment[source] != null) limits[target] = environment[source];
  }
  for (const [key,value] of Object.entries(limits)) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new Error(`Invalid resource limit ${key}`);
  }
  const authors = (task.authors ?? []).map(author => typeof author === 'string' ? author : author.name).filter(Boolean);
  return {
    ...(task.name ? {name:task.name} : {}),
    ...(task.version ? {version:String(task.version)} : {}),
    ...(authors.length ? {authors} : {}),
    ...(Object.keys(limits).length ? {limits} : {}),
    ...(config.metadata?.afe?.supports_over_target != null ? {supportsOverTarget:config.metadata.afe.supports_over_target} : {}),
  };
}

export function parseSelection(tsv) {
  const [header,...lines] = tsv.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/);
  const headings = header.split('\t');
  for (const key of ['题包','主领域','主要科学流程','归档相对路径']) {
    if (!headings.includes(key)) throw new Error(`Missing selection column: ${key}`);
  }
  const keys = new Set();
  return lines.filter(line => line.trim()).map((line,index) => {
    const cells = line.split('\t');
    if (cells.length !== headings.length) throw new Error(`Malformed selection row ${index+2}`);
    const row = Object.fromEntries(headings.map((key,i) => [key,cells[i].trim()]));
    const key = row['题包'];
    if (!key || keys.has(key)) throw new Error(`Duplicate or empty package key: ${key}`);
    keys.add(key);
    return row;
  });
}

export async function resolvePackage(root, row) {
  root = await realpath(root);
  const declared = row['发布题包路径'] || row.package_path;
  const domainView = path.join(root,'by_domain',row['主领域'],row['题包']);
  const workflowView = path.join(root,'by_scientific_workflow',row['主要科学流程'],row['题包']);
  const source = declared ? path.resolve(root,declared) : await exists(domainView) ? domainView : path.resolve(root,row['归档相对路径']);
  const resolved = await realpath(source);
  if (!inside(root,resolved) || !(await stat(resolved)).isDirectory()) throw new Error(`Package is outside the collection: ${row['题包']}`);
  if (!declared && await exists(workflowView) && await realpath(workflowView) !== resolved) {
    throw new Error(`Classification views select different versions: ${row['题包']}`);
  }
  return {directory:resolved,relativePath:path.relative(root,resolved).split(path.sep).join('/')};
}

async function publicDocumentPaths(root, config) {
  const selected = new Set();
  async function scan(relative) {
    const full = path.join(root,relative);
    if (!await exists(full)) return;
    // Follow only regular directories; explicit document reads are also bounded by realpath.
    for (const entry of await readdir(full,{withFileTypes:true})) {
      if (entry.name.startsWith('.')) continue;
      const next = path.posix.join(relative,entry.name);
      if (privateSegments.test(next)) continue;
      if (entry.isDirectory()) await scan(next);
      else if (entry.isFile() && (/\.md$/i.test(entry.name) || /\.json$/i.test(entry.name) && !datasetNames.test(entry.name))) {
        if (/^instruction(?:\.[a-z-]+)?\.md$/i.test(entry.name)) continue; // root instructions are authoritative
        selected.add(next);
      }
    }
  }
  for (const relative of inputRoots) await scan(relative);
  if (await exists(path.join(root,'README.public.md'))) selected.add('README.public.md');
  const declared = config.metadata?.website?.documents ?? [];
  if (!Array.isArray(declared)) throw new Error('metadata.website.documents must be an array of relative paths');
  for (const relative of declared) {
    if (typeof relative === 'string' && relative.split(/[\\/]/).includes('..')) throw new Error(`Public document escapes its package: ${relative}`);
    if (typeof relative !== 'string' || path.isAbsolute(relative) || privateSegments.test(relative) || !/\.(?:md|json)$/i.test(relative)) {
      throw new Error(`Not a public Markdown or JSON document: ${relative}`);
    }
    if (relative !== 'instruction.md') selected.add(relative);
  }
  return [...selected].sort((a,b)=>a.localeCompare(b,'en'));
}

async function readDocument(root, relative, role = 'supplement') {
  const content = await boundedFile(root,relative);
  const format = relative.endsWith('.json') ? 'json' : 'markdown';
  if (format === 'json') JSON.parse(content); // fail on invalid content; do not silently omit a scientific definition
  const translations = {};
  if (relative === 'instruction.md') {
    for (const lang of ['en','zh']) {
      const translation = `instruction.${lang}.md`;
      if (await exists(path.join(root,translation))) translations[lang] = await boundedFile(root,translation);
    }
  }
  return {path:relative,role,format,language:documentLanguage(content),content,
    ...(Object.keys(translations).length ? {translations} : {})};
}

export async function readHarborPackage(root, row, presentation = {}, defaultLevel = 1) {
  root = await realpath(root);
  const config = parseToml(await boundedFile(root,'task.toml'));
  const website = config.metadata?.website ?? {};
  const instruction = await readDocument(root,'instruction.md','instruction');
  const documents = [instruction];
  for (const relative of await publicDocumentPaths(root,config)) documents.push(await readDocument(root,relative));
  const declaredLevel = config.metadata?.afe?.level;
  const level = declaredLevel == null || declaredLevel === 'not-applicable' ? defaultLevel : Number(String(declaredLevel).replace(/^L/i,''));
  if (![1,2,3].includes(level)) throw new Error(`Invalid scientific level on ${row['题包']}: ${declaredLevel}`);
  const sourceHeading = markdownTitle(instruction.content);
  const display = !presentation.sourceHeading || presentation.sourceHeading === sourceHeading ? presentation : {id:presentation.id};
  const name = readableName(sourceHeading || config.task?.name?.split('/').at(-1) || row['题包']);
  const scientificContext = documents.find(doc => doc.path.endsWith('/experimental_context.json'));
  const contextText = scientificContext ? JSON.parse(scientificContext.content).scientific_question : null;
  const summary = website.summary_en || contextText || markdownExcerpt(instruction.translations?.en ?? instruction.content);
  const zhSummary = website.summary_zh || (instruction.translations?.zh ? markdownExcerpt(instruction.translations.zh) : summary);
  const id = website.slug || presentation.id || slug(row['题包']);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error(`Invalid task slug: ${id}`);
  const metadata = publicMetadata(config);
  return {
    id,archiveKey:row['题包'],
    title:website.title_en || display.title || name,
    domain:classificationKey(row['主领域'],'domain'),
    workflow:classificationKey(row['主要科学流程'],'workflow'),
    level,summary,
    ...(metadata.version ? {packageVersion:metadata.version} : {}),
    package:metadata,documents,
    zh:{title:website.title_zh || display.titleZh || readableName(markdownTitle(instruction.translations?.zh ?? instruction.content) || name),summary:zhSummary},
  };
}

export async function readCollection(source, {presentation = {}, defaultLevel = 1} = {}) {
  const root = await realpath(source);
  const rows = parseSelection(await readFile(path.join(root,'逐题分类.tsv'),'utf8'));
  if (!rows.length) throw new Error('The selected collection is empty');
  const tasks = [], packages = [], ids = new Set();
  for (const row of rows) {
    const {directory,relativePath} = await resolvePackage(root,row);
    // The published Drug collection belongs to Medicine. Resolve its selected
    // package version before applying this website classification.
    const publishedRow = relativePath.split('/').includes('drug_lk_hard') ? {...row,'主领域':'Medicine'} : row;
    const task = await readHarborPackage(directory,publishedRow,presentation[row['题包']],defaultLevel);
    if (ids.has(task.id)) throw new Error(`Duplicate task URL: ${task.id}`);
    ids.add(task.id);tasks.push(task);
    packages.push({key:task.archiveKey,path:relativePath,documents:task.documents.map(doc=>doc.path)});
  }
  tasks.sort((a,b)=>a.id.localeCompare(b.id,'en'));
  packages.sort((a,b)=>a.key.localeCompare(b.key,'en'));
  return {tasks,packages};
}
