export const demoQuestions = [
  {
    id: "variables-1",
    knowledge: "variables",
    type: "choice",
    prompt: "执行 x = 3; x += 2 后，x 的值是什么？",
    options: ["2", "3", "5", "报错"],
  },
  {
    id: "lists-1",
    knowledge: "lists",
    type: "choice",
    prompt: "哪个表达式可以取得列表 items 的第一个元素？",
    options: ["items[0]", "items[1]", "items.first", "first(items)"],
  },
  {
    id: "functions-1",
    knowledge: "functions",
    type: "code",
    prompt: "补全 add(a, b)，让它返回两个数字之和。",
    starter_code: "def add(a, b):\n    # 在这里填写\n    pass",
  },
];

export const demoDashboard = {
  user: { id: 1, name: "Puzzle 学习者", goal: "掌握 Python 基础" },
  overall: 62,
  mastery: [
    { id: "variables", name: "变量", score: 90 },
    { id: "lists", name: "列表", score: 60 },
    { id: "functions", name: "函数", score: 30 },
  ],
  today: {
    id: "functions-return",
    title: "Python 函数：参数与返回值",
    description: "学习如何定义函数、使用参数传递数据，并通过返回值让函数完成计算。",
    minutes: 25,
  },
};

export const demoPlan = {
  title: "你的 Python 学习路线",
  summary: "基础语法掌握稳定，建议从函数开始补齐代码组织能力。",
  progress: 62,
  current_module: "functions",
  modules: [
    { id: "variables", name: "变量", mastery: 90, status: "completed", estimated_minutes: 20 },
    { id: "conditions", name: "条件判断", mastery: 82, status: "completed", estimated_minutes: 25 },
    { id: "lists", name: "列表", mastery: 60, status: "completed", estimated_minutes: 30 },
    { id: "functions", name: "函数", mastery: 30, status: "current", estimated_minutes: 25 },
    { id: "modules", name: "模块", mastery: 0, status: "locked", estimated_minutes: 35 },
    { id: "files", name: "文件处理", mastery: 0, status: "locked", estimated_minutes: 35 },
  ],
};

