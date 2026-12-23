import path from 'node:path';
import katex from 'katex';
import MarkdownIt from 'markdown-it';
import {escape} from './layout.mjs';

const md = new MarkdownIt({html:false,linkify:false,typographer:false});
const anchorPart = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'');
export const documentAnchor = document => 'document-'+anchorPart(document.path);
export const documentSourcePath = (document,lang) => document.translations?.[lang] ? document.path.replace(/\.md$/,`.${lang}.md`) : document.path;
export const documentHref = (task,document,lang) => '/assets/downloads/tasks/'+task.id+'/'+documentSourcePath(document,lang);

const documentNames = {
  'instruction.md':['Task instructions','任务说明'],
  'contract.json':['Success criteria and output contract','验收条件与输出约定'],
  'experimental_context.json':['Experimental context','实验背景'],
  'items.json':['Questions and research topics','子题与检索主题'],
  'structures.json':['Structure and ligand definitions','结构与配体说明'],
  'protocol.json':['Scientific protocol','科学协议'],
  'representation.json':['Data representation','数据表示'],
  'methods.json':['Available methods','可选方法'],
  'units.json':['Quantities and units','科学量与单位'],
  'calculation_settings.json':['Calculation settings','计算设置'],
  'model_card.json':['Scientific model','科学模型'],
  'README.md':['Input documentation','输入材料说明'],
  'FORMAT.md':['Data format','数据格式'],
  'data_provenance.md':['Data provenance','数据来源'],
  'scoring_and_protocol.md':['Evaluation protocol','评价协议'],
  'reaction_templates.json':['Reaction templates','反应模板'],
  'starting_materials.json':['Starting materials','起始材料'],
  'routes.json':['Route definitions','路线定义'],
  'validation_request.json':['Validation request format','中途验证请求格式'],
};
export function documentTitle(document,lang) {
  const name=path.posix.basename(document.path);
  return documentNames[name]?.[lang==='zh'?1:0] ?? name;
}

export function renderTaskMarkdown(content,{document,documents}) {
  const prefix=documentAnchor(document);
  const env={};
  const formulae=[];
  // Reserve maths before Markdown escapes LaTeX delimiters. Render native MathML offline.
  const source=content.replace(/(\$\$?)([^$\n]+?)\1/g,(all,mark,expression)=>{
    try {
      const html=katex.renderToString(expression,{displayMode:mark==='$$',output:'mathml',trust:false,strict:false,maxSize:30});
      return 'AFEFORMULA'+formulae.push(html)+'END';
    } catch {return all;}
  });
  const tokens=md.parse(source,env);
  const used=new Map();
  const links=new Map(documents.map(doc=>[doc.path,documentAnchor(doc)]));
  function visit(tokens) {
    for (let i=0;i<tokens.length;i++) {
      const token=tokens[i];
      if (token.type==='heading_open' || token.type==='heading_close') {
        // The page owns h1 and each document owns h2; keep package headings beneath them.
        token.tag='h'+Math.min(6,Number(token.tag.slice(1))+2);
        if (token.type==='heading_open') {
          const base=anchorPart(tokens[i+1]?.content ?? 'section') || 'section';
          const n=(used.get(base)??0)+1;used.set(base,n);
          token.attrSet('id',prefix+'-'+base+(n>1?'-'+n:''));
        }
      }
      if (token.type==='link_open') {
        const href=token.attrGet('href');
        if (href && !/^(?:https?:|mailto:)/i.test(href)) {
          if (href.startsWith('#')) token.attrSet('href','#'+prefix+'-'+anchorPart(decodeURIComponent(href.slice(1))));
          else {
            const [file,fragment]=href.split('#');
            const target=path.posix.normalize(path.posix.join(path.posix.dirname(document.path),file));
            const linked=links.get(target) ?? links.get(file);
            if (linked) token.attrSet('href','#'+linked+(fragment?'-'+anchorPart(decodeURIComponent(fragment)):''));
            else {
              // Runtime file paths are not website routes. Preserve the visible reference without inventing a link.
              token.tag='span';token.attrs=[];
              let nesting=1;
              for(let j=i+1;j<tokens.length;j++) {
                if(tokens[j].type==='link_open')nesting++;
                if(tokens[j].type==='link_close' && --nesting===0){tokens[j].tag='span';break;}
              }
            }
          }
        }
      }
      if(token.children)visit(token.children);
    }
  }
  visit(tokens);
  return md.renderer.render(tokens,md.options,env)
    .replace(/AFEFORMULA(\d+)END/g,(original,index)=>formulae[index-1]??original)
    .replaceAll('<table>','<div class="task-table" tabindex="0"><table>')
    .replaceAll('</table>','</table></div>');
}

function structuredValue(value,lang) {
  const zh=lang==='zh';
  if (value===null) return '<code>null</code>';
  if (typeof value==='boolean' || typeof value==='number') return '<code>'+escape(value)+'</code>';
  if (typeof value==='string') return '<span>'+escape(value)+'</span>';
  if (Array.isArray(value)) {
    if (!value.length) return '<code>[]</code>';
    if (value.length>6 && value.every(item=>item && typeof item==='object')) {
      return `<div class="task-records"><p class="task-record-count">${value.length} ${zh?'项':'records'}</p>${value.map((item,index)=>{
        const label=[item.id ?? item.name ?? (zh?'第 '+(index+1)+' 项':'Record '+(index+1)),item.type,item.target].filter(v=>v!=null).join(' · ');
        return `<details><summary>${escape(label)}</summary>${structuredValue(item,lang)}</details>`;
      }).join('')}</div>`;
    }
    return '<ol class="task-values">'+value.map(item=>'<li>'+structuredValue(item,lang)+'</li>').join('')+'</ol>';
  }
  return '<dl class="task-properties">'+Object.entries(value).map(([key,item])=>
    `<div><dt><code>${escape(key)}</code></dt><dd>${structuredValue(item,lang)}</dd></div>`).join('')+'</dl>';
}

export function taskDocuments(task,lang) {
  if (!task.documents?.length) return {contents:'',html:''};
  const zh=lang==='zh';
  const html=task.documents.map(document=>{
    const content=document.translations?.[lang] ?? document.content;
    const body=document.format==='markdown'
      ? `<div class="task-prose" lang="${document.translations?.[lang] ? lang : document.language}">${renderTaskMarkdown(content,{document,documents:task.documents})}</div>`
      : `<div class="task-structured">${structuredValue(JSON.parse(content),lang)}</div>`;
    return `<section class="task-document" aria-labelledby="${documentAnchor(document)}">
      <header class="task-document-heading"><div><h2 id="${documentAnchor(document)}">${escape(documentTitle(document,lang))}</h2><p>${escape(documentSourcePath(document,lang))}</p></div>
      <a class="text-link" href="${escape(documentHref(task,document,lang))}" download="${escape(path.posix.basename(documentSourcePath(document,lang)))}">${zh?'原文件':'Source file'} <span aria-hidden="true">↓</span></a></header>${body}</section>`;
  }).join('\n');
  // Expose actual section headings for long, single-file briefs.
  const sections=[...html.matchAll(/<h([234]) id="([^"]+)">([\s\S]*?)<\/h\1>/g)];
  const links=sections.filter(([_,level])=>level!=='3'||sections.filter(([,n])=>n==='3').length>1)
    .map(([,,id,title])=>`<li><a href="#${id}">${title.replace(/<[^>]*>/g,'')}</a></li>`).join('');
  const contents=`<nav class="task-contents" aria-label="${zh?'题目内容':'Task contents'}"><h2>${zh?'本题内容':'On this task'}</h2><ol>${links}</ol></nav>`;
  return {contents,html};
}

export function packageFacts(task,lang) {
  if (!task.package) return '';
  const zh=lang==='zh';
  const facts=[];
  const add=(label,value)=>{if(value!=null)facts.push(`<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`);};
  add(zh?'题包名称':'Package name',task.package.name ?? task.archiveKey);
  if(task.package.authors?.length)add(zh?'任务作者':'Task authors',task.package.authors.join(' · '));
  const limits=task.package.limits ?? {};
  const number=value=>new Intl.NumberFormat(lang).format(value);
  if(limits.timeoutSeconds!=null)add(zh?'运行时限':'Execution time limit',number(limits.timeoutSeconds)+(zh?' 秒':' s'));
  if(limits.cpus!=null)add('CPU',number(limits.cpus)+(zh?' 核':' cores'));
  if(limits.gpus!=null)add('GPU',number(limits.gpus));
  if(limits.memoryMiB!=null)add(zh?'内存':'Memory',number(limits.memoryMiB)+' MiB');
  if(limits.storageMiB!=null)add(zh?'存储空间':'Storage',number(limits.storageMiB)+' MiB');
  return facts.join('');
}
