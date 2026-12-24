import {researchHeader, researchNote} from './research-note.mjs';
import {readFile} from 'node:fs/promises';
import {blogHref, blogPosts} from '../data/blog.mjs';
import {escape} from './layout.mjs';

const label = lang => lang === 'zh' ? '博客' : 'Blogs';

function indexPage(lang) {
  const dateFormat = new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en', {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  });
  return `<section class="site-frame section-landing blog-index">
    <h1 class="section-title">${label(lang)}</h1>
    <ul class="blog-entries">${blogPosts.map(post => `<li>
      <a href="${blogHref(post)}">
        <span class="blog-stage">${escape(post[lang].stage)}</span>
        <div class="blog-entry-heading">
          <h2>${escape(post[lang].title)}</h2>
          ${post.preview?`<span class="draft">${lang==='zh'?'研究预览':'Research preview'}</span>`:`<time datetime="${escape(post.updated??post.published)}">${post.updated?(lang==='zh'?'更新于 ':'Updated '):''}${dateFormat.format(new Date(post.updated??post.published))}</time>`}
        </div>
        <p>${escape(post[lang].description)}</p>
      </a></li>`).join('')}</ul>
  </section>`;
}

async function articlePage(post, lang) {
  const research = post.slug === 'two-rounds';
  const body = research ? researchNote(lang) : await readFile(new URL(`../data/blog/${post.slug}/${lang}.html`, import.meta.url), 'utf8');
  const zh = lang === 'zh';
  const contents = zh ? '文章目录' : 'On this page';
  const chapters = [...body.matchAll(/<h2 id="([a-z0-9-]+)">([^<]+)<\/h2>/g)];
  const toc = chapters.map(([,id,title]) => `<li><a href="#${id}">${title}</a></li>`).join('');
  const header = research ? researchHeader(lang, post[lang]) : `<header class="blog-head"><a class="blog-parent" href="/blogs/"><span aria-hidden="true">←</span> ${label(lang)}</a>
      <h1 class="section-title">${escape(post[lang].title)}</h1><p>${escape(post[lang].description)}</p>
    </header>`;
  return `<article class="site-frame section-landing blog-article${research ? ' research-article' : ''}">
    ${header}
    <div class="blog-reading">
      ${toc ? `<nav class="blog-contents" aria-label="${contents}"><details open><summary>${contents}</summary><ul>${toc}</ul></details></nav>` : ''}
      <div class="blog-prose">${body}</div>
    </div>
  </article>`;
}

export async function blogPages(lang) {
  const articles = await Promise.all(blogPosts.map(async post => ({
    route: blogHref(post), ...post[lang], body: await articlePage(post, lang),
  })));
  return [{route: '/blogs/', title: label(lang), description: lang === 'zh'
    ? '阅读 Agent Frontier Exam 的项目文章和共建指南。'
    : 'Articles and contributor guides from Agent Frontier Exam.', body: indexPage(lang)}, ...articles];
}
