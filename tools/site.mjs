// 课程和站点资料的唯一配置。新增课程后，在 content/ 添加同名 course 的 Markdown。
export const site = {
  name: 'Lupi space', author: 'Lupi', url: 'https://lupi-max416.github.io',
  github: 'https://github.com/lupi-max416',
  intro: '写下数学与计算机里的所学、所想。',
  courses: {
    'linear-algebra': { label: '线性代数', field: '数学', icon: 'sigma', tone: 'blue', cover: 'composition',
      description: '从具体的点和图出发，理解矩阵与线性变换。' },
    'data-structures': { label: '数据结构', field: '计算机', icon: 'network', tone: 'mint', cover: 'graph',
      description: '画一张图，跑一段代码，看看数据如何组织、算法如何工作。' },
    journal: { label: '随笔', field: '随笔', icon: 'feather', tone: 'lilac', cover: 'window', journal: true }
  }
};
