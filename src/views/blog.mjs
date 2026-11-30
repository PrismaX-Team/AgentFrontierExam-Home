import {readFile} from 'node:fs/promises';
import {blogHref, blogPosts} from '../data/blog.mjs';
import {escape} from './layout.mjs';

const label = lang => lang === 'zh' ? '博客' : 'Blogs';

function indexPage(lang) {
  const zh = lang === 'zh';
  return `<section class="site-frame section-landing blog-index">
    <h1 class="section-title">${label(lang)}</h1>
    <ul class="blog-entries">${blogPosts.map(post => `<li>
      <a href="${blogHref(post)}">
        <div class="blog-card-copy">
          <h2>${escape(post[lang].title)}</h2>
          <p>${escape(post[lang].description)}</p>
          <span class="blog-read">${zh ? '阅读全文' : 'Read article'} <span aria-hidden="true">↗</span></span>
        </div>
        ${post[lang].coverLabels ? `<div class="blog-card-art" aria-hidden="true">
          <div class="blog-package">
            ${post[lang].coverLabels.map((text,i) => `<span class="blog-package-sheet blog-package-sheet-${i}">${escape(text)}</span>`).join('')}
            <span class="blog-package-front"><code>task_package/</code><img src="/assets/afe-mark.svg" width="26" height="26" alt=""></span>
          </div>
        </div>` : ''}
      </a></li>`).join('')}</ul>
  </section>`;
}

async function articlePage(post, lang) {
  const body = await readFile(new URL(`../data/blog/${post.slug}/${lang}.html`, import.meta.url), 'utf8');
  const zh = lang === 'zh';
  const contents = zh ? '文章目录' : 'On this page';
  const chapters = [...body.matchAll(/<h2 id="([a-z0-9-]+)">([^<]+)<\/h2>/g)];
  const toc = chapters.map(([,id,title]) => `<li><a href="#${id}">${title}</a></li>`).join('');
  return `<article class="site-frame section-landing blog-article">
    <header class="blog-head"><a class="blog-parent" href="/blogs/"><span aria-hidden="true">←</span> ${label(lang)}</a>
      <h1 class="section-title">${escape(post[lang].title)}</h1><p>${escape(post[lang].description)}</p>
    </header>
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
