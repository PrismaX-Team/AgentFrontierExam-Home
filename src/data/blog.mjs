export const contributorGuide = {
  slug: 'contributor-guide',
  published: '2026-11-30',
  updated: '2026-12-22',
  en: {
    title: 'Contributor guide',
    description: 'Take a scientific question from its first formulation to a task another researcher can run and evaluate.',
  },
  zh: {
    title: '共建指南',
    description: '从提出科学问题开始，明确验收证据，制作一份同行可以运行和评审的科研任务包。',
  },
};

export const researchPost = {
  slug:'two-rounds',
  preview:true,
  en:{
    title:'Can agents build on earlier research?',
    description:'Seven models face the same 35 problems twice. Follow a telescope design through both rounds, then see how a team tackles a different task.'
  },
  zh:{
    title:'前人的工作，能让智能体走多远？',
    description:'七个模型，两轮研究。从一座望远镜该建在哪里讲起，看看智能体如何利用已有成果，又如何与其他智能体协作。'
  }
};

export const blogPosts = [researchPost,contributorGuide];
export const blogHref = post => `/blogs/${post.slug}/`;
