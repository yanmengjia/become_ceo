import { useEffect, useRef, useState } from 'react';
import {
  Users,
  DollarSign,
  Code,
  PenTool,
  Server,
  Lightbulb,
  Smartphone,
  Cpu,
  Target,
  UserPlus,
  ShieldAlert,
  Briefcase,
  AlertTriangle,
  Megaphone,
  Wrench,
  Trophy,
  ArrowRight,
  AlertOctagon,
  Building2,
  Rocket,
} from 'lucide-react';

const TICK_RATE = 100;
const SALARY_PER_TICK = 1.2;
const INCOME_PER_USER = 0.035;
const SERVER_COST_PER_USER = 0.015;
const CHURN_RATE_BASE = 0.001;
const MAX_TEMP = 100;
const COOLING_RATE = 0.4;
const HEATING_RATE_PER_USER = 0.0008;
const CLICK_COOLING = 12;
const RETENTION_COST = 400;

const GAME_STAGES = [
  {
    id: 0,
    title: '车库草台班子',
    sub: 'Garage Startup',
    desc: '你和几个哥们在充满霉味的地下室里写下了第一行代码。没有空调，只有梦想和泡面。',
    goals: [
      { type: 'users', target: 500, label: '获得 500 名种子用户' },
      { type: 'code', target: 200, label: '积累 200 Code 点数' },
    ],
    reward: 1500,
    unlocks: '解锁基础招聘',
    features: { ddos: false, poaching: false, competition: false },
  },
  {
    id: 1,
    title: '搬进孵化器',
    sub: 'Seed Round',
    desc: '你们拿到了天使投资！搬进了像样的共享办公室。但好景不长，行业巨头 Evil Corp 开始注意到你们了。',
    goals: [
      { type: 'users', target: 2500, label: '用户量突破 2,500' },
      { type: 'project', target: 2, label: '研发"会员系统"' },
    ],
    reward: 4000,
    unlocks: '解锁营销策略，竞争对手出现',
    features: { ddos: false, poaching: true, competition: true },
  },
  {
    id: 2,
    title: '独角兽战争',
    sub: 'Series B Expansion',
    desc: '为了抢占市场份额，双方已经杀红了眼。黑客攻击、挖墙脚成了家常便饭。挺住，黎明就在前方！',
    goals: [
      { type: 'marketShare', target: 45, label: '市场份额 > 45%' },
      { type: 'cash', target: 10000, label: '持有现金 > $10,000' },
    ],
    reward: 8000,
    unlocks: '解锁高级防御，DDoS 攻击频率增加',
    features: { ddos: true, poaching: true, competition: true },
  },
  {
    id: 3,
    title: '纳斯达克敲钟',
    sub: 'IPO & Beyond',
    desc: '恭喜！你们已经成为行业霸主。现在的目标是保持增长，完成上市敲钟的最后冲刺！',
    goals: [
      { type: 'users', target: 25000, label: '用户突破 25,000' },
      { type: 'techDebt', target: 5, label: '技术债控制在 5% 以下' },
    ],
    reward: 50000,
    unlocks: '通关游戏',
    features: { ddos: true, poaching: true, competition: true },
  },
];

const MARKETING_STRATEGIES = [
  { id: 'none', label: '零预算', cost: 0, power: 0 },
  { id: 'social', label: '社媒推广', cost: 80, power: 2 },
  { id: 'kol', label: '网红带货', cost: 200, power: 5 },
  { id: 'tv', label: '电视广告', cost: 500, power: 12 },
];

const EMPLOYEE_TYPES = {
  DEV: { label: '后端开发', icon: Code, color: 'text-blue-400' },
  DESIGN: { label: '产品设计', icon: PenTool, color: 'text-pink-400' },
  OPS: { label: '运维专家', icon: Server, color: 'text-green-400' },
};

const PROJECTS = [
  { id: 1, name: 'MVP 原型', costCode: 80, costDesign: 40, boost: 1.2, desc: '解锁基础增长。' },
  { id: 2, name: '会员系统', costCode: 250, costDesign: 120, boost: 1.5, desc: '增加单用户收入。' },
  { id: 3, name: '短视频算法', costCode: 600, costDesign: 300, boost: 2.0, desc: '大幅提升用户留存。' },
  { id: 4, name: 'AI 大模型', costCode: 1500, costDesign: 800, boost: 3.0, desc: '估值起飞。' },
];

const CRISIS_EVENTS = [
  {
    id: 'leak',
    title: '严重数据泄露',
    desc: '黑客窃取了用户数据！公开道歉会流失大量用户，掩盖事实需支付巨额封口费。',
    options: [
      {
        label: '公开道歉 (-40%用户)',
        effect: (state) => ({ ...state, users: Math.floor(state.users * 0.6), eventMsg: '用户信任崩塌' }),
      },
      {
        label: '支付封口费 (-$3000)',
        effect: (state) => ({ ...state, cash: state.cash - 3000, eventMsg: '现金流受到重创' }),
      },
    ],
  },
  {
    id: 'vc',
    title: '激进投资意向',
    desc: '一家 VC 愿意提供资金，但要求拥有代码所有权（清空 Code 点数）。',
    options: [
      {
        label: '接受投资 (+$3000, 清空Code)',
        effect: (state) => ({ ...state, cash: state.cash + 3000, codePoints: 0, eventMsg: '获得资金，代码库被清空' }),
      },
      { label: '拒绝', effect: (state) => ({ ...state, eventMsg: '保持了独立性' }) },
    ],
  },
  {
    id: 'server_crash',
    title: '核心机房事故',
    desc: '主数据中心发生火灾！如果不立即更换设备，服务将长期不稳定。',
    options: [
      { label: '紧急采购 (-$1500)', effect: (state) => ({ ...state, cash: state.cash - 1500, eventMsg: '设备已更新' }) },
      {
        label: '凑合着用 (技术债+30)',
        effect: (state) => ({ ...state, techDebt: Math.min(100, (state.techDebt || 0) + 30), eventMsg: '系统极不稳定' }),
      },
    ],
  },
];

export default function App() {
  const [cash, setCash] = useState(1200);
  const [users, setUsers] = useState(50);
  const [competitorUsers, setCompetitorUsers] = useState(1500);
  const [codePoints, setCodePoints] = useState(0);
  const [designPoints, setDesignPoints] = useState(0);
  const [projectsUnlocked, setProjectsUnlocked] = useState([]);
  const [incomeRate, setIncomeRate] = useState(1.0);

  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [showStageModal, setShowStageModal] = useState(true);
  const [marketingStrategy, setMarketingStrategy] = useState('none');
  const [techDebt, setTechDebt] = useState(0);
  const [activeEvent, setActiveEvent] = useState(null);
  const [eventResult, setEventResult] = useState(null);

  const [employees, setEmployees] = useState([
    { id: 1, type: 'DEV', state: 'working', stateTimer: 0, progress: 0, isPoached: false, poachTimer: 0 },
    { id: 2, type: 'DESIGN', state: 'working', stateTimer: 0, progress: 0, isPoached: false, poachTimer: 0 },
  ]);
  const [serverTemp, setServerTemp] = useState(20);
  const [serverHealth, setServerHealth] = useState(100);
  const [isServerDown, setIsServerDown] = useState(false);

  const [ddosActive, setDdosActive] = useState(false);
  const [ddosPackets, setDdosPackets] = useState([]);
  const [floaters, setFloaters] = useState([]);
  const [sprintMode, setSprintMode] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  const gameLoopRef = useRef();
  const currentStage = GAME_STAGES[currentStageIndex];

  const addFloater = (text, x, y, color = 'text-white') => {
    const id = Date.now() + Math.random();
    setFloaters((prev) => [...prev, { id, text, x, y, color }]);
    setTimeout(() => {
      setFloaters((prev) => prev.filter((f) => f.id !== id));
    }, 1000);
  };

  const checkStageGoals = () => {
    if (gameWon) return;
    const goals = currentStage.goals;
    const allMet = goals.every((goal) => {
      if (goal.type === 'users') return users >= goal.target;
      if (goal.type === 'code') return codePoints >= goal.target;
      if (goal.type === 'cash') return cash >= goal.target;
      if (goal.type === 'project') return projectsUnlocked.includes(goal.target);
      if (goal.type === 'marketShare') return (users / (users + competitorUsers)) * 100 >= goal.target;
      if (goal.type === 'techDebt') return techDebt < goal.target;
      return false;
    });

    if (allMet) {
      if (currentStageIndex < GAME_STAGES.length - 1) {
        setCurrentStageIndex((prev) => prev + 1);
        setShowStageModal(true);
        setCash((c) => c + currentStage.reward);
      } else {
        setGameWon(true);
      }
    }
  };

  useEffect(() => {
    if (gameOver || activeEvent || showStageModal || gameWon) return;

    gameLoopRef.current = setInterval(() => {
      checkStageGoals();

      if (cash < -1000) {
        setGameOver(true);
        clearInterval(gameLoopRef.current);
        return;
      }

      const debtGrowth = (users > 300 ? 0.03 : 0) + (sprintMode ? 0.1 : 0);
      setTechDebt((prev) => Math.min(100, prev + debtGrowth));

      let competitorMarketingPower = 0;
      if (currentStage.features.competition) {
        competitorMarketingPower = currentStageIndex * 3 + (users > 3000 ? 8 : 0);
      }

      const myMarketing = MARKETING_STRATEGIES.find((s) => s.id === marketingStrategy);
      const marketingCost = myMarketing.cost / 10;

      const salaryCost = employees.length * SALARY_PER_TICK * (sprintMode ? 2 : 1);
      const serverOpCost = users * SERVER_COST_PER_USER;
      const totalExpenses = salaryCost + serverOpCost + marketingCost;
      const grossIncome = users * INCOME_PER_USER * incomeRate * (ddosActive ? 0.1 : 1);
      setCash((prev) => prev + grossIncome - totalExpenses);

      const currentChurn = users * CHURN_RATE_BASE;
      const powerDiff = myMarketing.power - competitorMarketingPower;
      const marketingEffect = powerDiff * 2.5;

      if (!ddosActive && !isServerDown) {
        const organicGrowth = (1.5 - currentStageIndex * 0.4) * incomeRate;
        const totalChange = organicGrowth + marketingEffect - currentChurn;
        setUsers((prev) => Math.max(0, prev + totalChange));

        if (currentStage.features.competition) {
          setCompetitorUsers((prev) => prev + competitorMarketingPower * 1.8 + (ddosActive ? 5 : 0));
        }
      } else {
        const loss = 5;
        setUsers((u) => Math.max(0, u - loss));
        setCompetitorUsers((c) => c + loss);
      }

      if (currentStageIndex >= 1 && Math.random() < 0.0003 && !ddosActive && !isServerDown) {
        const event = CRISIS_EVENTS[Math.floor(Math.random() * CRISIS_EVENTS.length)];
        setActiveEvent(event);
      }

      setEmployees((prevEmps) => {
        const shouldPoach = currentStage.features.poaching && Math.random() < 0.0008 && prevEmps.length > 0;
        let poachedIndex = -1;
        if (shouldPoach) {
          const candidates = prevEmps
            .map((e, i) => (!e.isPoached && e.state !== 'sleeping' ? i : -1))
            .filter((i) => i !== -1);
          if (candidates.length > 0) poachedIndex = candidates[Math.floor(Math.random() * candidates.length)];
        }

        const nextEmps = prevEmps.map((emp, index) => {
          if (index === poachedIndex) return { ...emp, isPoached: true, poachTimer: 80 };
          if (emp.isPoached) {
            if (emp.poachTimer <= 0) return null;
            return { ...emp, poachTimer: emp.poachTimer - 1 };
          }
          if (emp.state === 'working' && Math.random() < 0.005) return { ...emp, state: 'sleeping', stateTimer: 300 };
          if (emp.state === 'working' && Math.random() < 0.003) return { ...emp, state: 'idea', stateTimer: 50 };
          if (emp.state === 'sleeping') {
            if (emp.stateTimer <= 0) return { ...emp, state: 'working' };
            return { ...emp, stateTimer: emp.stateTimer - 1 };
          }
          if (emp.state === 'idea') {
            if (emp.stateTimer <= 0) return { ...emp, state: 'working' };
            return { ...emp, stateTimer: emp.stateTimer - 1 };
          }

          const speed = sprintMode ? 3.0 : 1.5;
          let newProgress = emp.progress + speed;
          if (newProgress >= 100) {
            if (emp.type === 'DEV') setCodePoints((c) => c + 25);
            if (emp.type === 'DESIGN') setDesignPoints((d) => d + 25);
            if (emp.type === 'OPS') setServerTemp((t) => Math.max(20, t - 2));
            newProgress = 0;
          }
          return { ...emp, progress: newProgress };
        });

        return nextEmps.filter((e) => e !== null);
      });

      if (isServerDown) {
        setServerHealth((prev) => Math.min(100 - techDebt, prev + 0.3));
        if (serverHealth >= 100 - techDebt - 1) {
          setIsServerDown(false);
          setServerTemp(60);
          addFloater('重启成功！', 50, 50, 'text-green-400');
        }
      } else {
        setServerTemp((prev) => {
          let change = users * HEATING_RATE_PER_USER - COOLING_RATE;
          if (ddosActive) change += 2.5;
          change += techDebt * 0.02;

          const newTemp = Math.max(20, Math.min(MAX_TEMP + 50, prev + change));
          const explosionThreshold = MAX_TEMP - techDebt * 0.4;

          if (newTemp >= explosionThreshold) {
            setIsServerDown(true);
            setServerHealth(0);
            setUsers((u) => Math.floor(u * 0.7));
            setDdosActive(false);
            setDdosPackets([]);
            addFloater('服务器过载熔毁！！', 50, 50, 'text-red-600 font-bold text-2xl');
          }
          return newTemp;
        });
      }

      if (currentStage.features.ddos && !ddosActive && !isServerDown && Math.random() < 0.0015) {
        setDdosActive(true);
        addFloater('DDoS 攻击检测！', 50, 20, 'text-red-500 font-bold');
      }
      if (ddosActive) {
        if (Math.random() < 0.15) {
          const id = Date.now();
          setDdosPackets((prev) => [...prev, { id, x: Math.random() * 80 + 10, y: Math.random() * 60 + 20 }]);
        }
        if (ddosPackets.length > 5) {
          setCash((c) => c - 15);
          const loss = 2;
          setUsers((u) => Math.max(0, u - loss));
          setCompetitorUsers((c) => c + loss);
        }
      }

      if (sprintMode && cash < 100) setSprintMode(false);
    }, TICK_RATE);

    return () => clearInterval(gameLoopRef.current);
  }, [
    sprintMode,
    ddosActive,
    isServerDown,
    employees.length,
    users,
    incomeRate,
    serverHealth,
    ddosPackets.length,
    cash,
    competitorUsers,
    gameOver,
    activeEvent,
    marketingStrategy,
    techDebt,
    currentStageIndex,
    showStageModal,
    gameWon,
  ]);

  const handleEventChoice = (choice) => {
    const nextState = choice.effect({ cash, users, incomeRate, codePoints, techDebt });
    if (nextState.cash !== undefined) setCash(nextState.cash);
    if (nextState.users !== undefined) setUsers(nextState.users);
    if (nextState.incomeRate !== undefined) setIncomeRate(nextState.incomeRate);
    if (nextState.codePoints !== undefined) setCodePoints(nextState.codePoints);
    if (nextState.techDebt !== undefined) setTechDebt(nextState.techDebt);
    setEventResult(nextState.eventMsg);
    setActiveEvent(null);
    setTimeout(() => setEventResult(null), 3000);
  };

  const handleRefactor = () => {
    if (codePoints >= 100 && techDebt > 0) {
      setCodePoints((c) => c - 100);
      setTechDebt((d) => Math.max(0, d - 20));
      addFloater('技术债 -20', 50, 50, 'text-blue-400 font-bold');
    } else {
      addFloater('Code 不足', 50, 50, 'text-red-400');
    }
  };

  const handleEmployeeClick = (emp) => {
    if (emp.isPoached) {
      if (cash >= RETENTION_COST) {
        setCash((c) => c - RETENTION_COST);
        setEmployees((prev) =>
          prev.map((item) => (item.id === emp.id ? { ...item, isPoached: false, poachTimer: 0 } : item)),
        );
        addFloater('挽留成功', Math.random() * 80, Math.random() * 80, 'text-green-400 font-bold');
      } else {
        addFloater('资金不足!', Math.random() * 80, Math.random() * 80, 'text-red-500');
      }
      return;
    }
    if (emp.state === 'sleeping') {
      setEmployees((prev) => prev.map((e) => (e.id === emp.id ? { ...e, state: 'working', progress: 50 } : e)));
      addFloater('醒醒！', Math.random() * 80, Math.random() * 80, 'text-yellow-400');
    } else if (emp.state === 'idea') {
      const bonusCode = 50;
      const bonusDesign = 30;
      setCodePoints((c) => c + bonusCode);
      setDesignPoints((d) => d + bonusDesign);
      setEmployees((prev) => prev.map((e) => (e.id === emp.id ? { ...e, state: 'working' } : e)));
      addFloater(`+${bonusCode} Code`, Math.random() * 80, Math.random() * 80, 'text-purple-400');
    }
  };

  const handleServerClick = () => {
    if (isServerDown) return;
    setServerTemp((prev) => Math.max(20, prev - CLICK_COOLING));
    addFloater(`-${CLICK_COOLING}°C`, 70, 40, 'text-cyan-300');
  };

  const handleDdosPacketClick = (id) => {
    setDdosPackets((prev) => prev.filter((p) => p.id !== id));
    addFloater('拦截!', Math.random() * 80, Math.random() * 80, 'text-green-400');
    if (Math.random() < 0.1) {
      setDdosActive(false);
      setDdosPackets([]);
      addFloater('击退攻击！', 50, 50, 'text-green-500 font-bold text-xl');
    }
  };

  const handleHire = (type) => {
    if (cash < 500) return;
    setCash((c) => c - 500);
    const nextId = Math.max(...employees.map((e) => e.id), 0) + 1;
    setEmployees((prev) => [
      ...prev,
      { id: nextId, type, state: 'working', progress: 0, stateTimer: 0, isPoached: false, poachTimer: 0 },
    ]);
  };

  const handleProjectUnlock = (project) => {
    if (codePoints >= project.costCode && designPoints >= project.costDesign) {
      setCodePoints((c) => c - project.costCode);
      setDesignPoints((d) => d - project.costDesign);
      setProjectsUnlocked((prev) => [...prev, project.id]);
      setIncomeRate((prev) => prev * project.boost);
      addFloater('研发成功！', 50, 50, 'text-yellow-300 font-bold text-xl');
    }
  };

  const handleRestart = () => {
    setCash(1200);
    setUsers(50);
    setCompetitorUsers(1500);
    setCodePoints(0);
    setDesignPoints(0);
    setProjectsUnlocked([]);
    setIncomeRate(1.0);
    setTechDebt(0);
    setMarketingStrategy('none');
    setEmployees([
      { id: 1, type: 'DEV', state: 'working', stateTimer: 0, progress: 0, isPoached: false, poachTimer: 0 },
      { id: 2, type: 'DESIGN', state: 'working', stateTimer: 0, progress: 0, isPoached: false, poachTimer: 0 },
    ]);
    setServerTemp(20);
    setIsServerDown(false);
    setGameOver(false);
    setGameWon(false);
    setActiveEvent(null);
    setCurrentStageIndex(0);
    setShowStageModal(true);
  };

  const totalMarket = users + competitorUsers;
  const marketSharePct = totalMarket === 0 ? 0 : (users / totalMarket) * 100;

  const myMarketing = MARKETING_STRATEGIES.find((s) => s.id === marketingStrategy);
  const currentMarketingCost = (myMarketing.cost / 10) * 10;
  const currentSalaryCost = employees.length * SALARY_PER_TICK * (sprintMode ? 2 : 1) * 10;
  const currentServerCost = users * SERVER_COST_PER_USER * 10;
  const currentIncome = users * INCOME_PER_USER * incomeRate * (ddosActive ? 0.1 : 1) * 10;
  const netProfit = currentIncome - (currentSalaryCost + currentServerCost + currentMarketingCost);

  return (
    <div className="w-full h-screen bg-gray-900 text-white font-sans overflow-hidden select-none flex flex-col relative">
      {showStageModal && (
        <div className="absolute inset-0 z-[110] bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-gray-800 border-2 border-red-500 rounded-xl max-w-2xl w-full p-8 shadow-2xl animate-float-up">
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="text-red-400 font-mono text-sm uppercase tracking-widest mb-1">
                  Hard Mode: Chapter {currentStage.id + 1}
                </div>
                <h1 className="text-4xl font-bold text-white mb-2">{currentStage.title}</h1>
                <h2 className="text-xl text-gray-400 font-light">{currentStage.sub}</h2>
              </div>
              <Building2 size={64} className="text-gray-600" />
            </div>
            <p className="text-gray-300 text-lg leading-relaxed mb-8 border-l-4 border-red-500 pl-4 py-2 bg-gray-900/50">
              {currentStage.desc}
            </p>
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
                <h3 className="text-sm font-bold text-gray-400 mb-3 flex items-center gap-2">
                  <Target size={16} /> 阶段目标
                </h3>
                <ul className="space-y-2">
                  {currentStage.goals.map((g, i) => (
                    <li key={i} className="text-sm text-yellow-300 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full" />
                      {g.label}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
                <h3 className="text-sm font-bold text-gray-400 mb-3 flex items-center gap-2">
                  <Rocket size={16} /> 新特性 & 奖励
                </h3>
                <div className="text-green-400 font-bold mb-1">+ ${currentStage.reward} 启动资金</div>
                <div className="text-gray-300 text-sm">{currentStage.unlocks}</div>
              </div>
            </div>
            <button
              onClick={() => setShowStageModal(false)}
              className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg text-xl transition-all flex items-center justify-center gap-2 group"
            >
              接受挑战 <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      )}

      {gameWon && (
        <div className="absolute inset-0 z-[120] bg-black/90 flex items-center justify-center flex-col text-white">
          <Trophy size={80} className="text-yellow-400 mb-6 animate-bounce" />
          <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-orange-500">
            IPO 上市成功！
          </h1>
          <p className="text-gray-300 mb-8 text-xl max-w-md text-center">你缔造了一个商业帝国，成为了亿万富翁。华尔街为你欢呼！</p>
          <div className="flex gap-4">
            <button onClick={handleRestart} className="px-8 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 font-bold">
              重新开始
            </button>
          </div>
        </div>
      )}

      {activeEvent && (
        <div className="absolute inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-800 border-2 border-yellow-500 rounded-lg max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-4 text-yellow-500">
              <AlertTriangle size={32} />
              <h2 className="text-2xl font-bold">{activeEvent.title}</h2>
            </div>
            <p className="text-gray-300 mb-8 text-lg">{activeEvent.desc}</p>
            <div className="grid grid-cols-2 gap-4">
              {activeEvent.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleEventChoice(opt)}
                  className="bg-gray-700 hover:bg-gray-600 border border-gray-600 p-4 rounded text-left transition-colors group"
                >
                  <div className="font-bold text-white group-hover:text-yellow-400 mb-1">{opt.label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {gameOver && (
        <div className="absolute inset-0 z-[100] bg-gray-900 flex items-center justify-center flex-col text-white">
          <AlertOctagon size={64} className="text-red-500 mb-4" />
          <h1 className="text-4xl font-bold mb-2">公司破产</h1>
          <p className="text-gray-400 mb-6">残酷的市场淘汰了你。</p>
          <button onClick={handleRestart} className="px-6 py-3 bg-blue-600 rounded-lg hover:bg-blue-500 font-bold mt-4">
            重新创业
          </button>
        </div>
      )}

      {eventResult && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-[90] bg-blue-600 text-white px-6 py-2 rounded-full shadow-lg font-bold animate-bounce">
          {eventResult}
        </div>
      )}

      <div className="h-auto bg-gray-800 border-b border-gray-700 flex flex-col z-20 shadow-lg">
        <div className="h-2 w-full flex bg-gray-900 relative group">
          <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${marketSharePct}%` }} />
          <div className="h-full bg-red-900 transition-all duration-500 flex-1" />
        </div>
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex gap-6 items-center">
            <StatItem icon={DollarSign} value={Math.floor(cash)} label="现金" color={cash < 300 ? 'text-red-500 animate-pulse' : 'text-green-400'} />
            <div className="flex items-center gap-4 bg-gray-900/50 p-2 rounded-lg border border-gray-700">
              <div className="text-right">
                <div className="text-xs text-blue-300 font-bold">用户</div>
                <div className="text-lg font-mono leading-none">{Math.floor(users)}</div>
              </div>
              <div className="text-xs text-gray-500 font-bold">VS</div>
              <div className="text-left">
                <div className="text-xs text-red-400 font-bold">竞品</div>
                <div className="text-lg font-mono leading-none">{Math.floor(competitorUsers)}</div>
              </div>
            </div>
            <div className="w-px h-8 bg-gray-600 mx-2" />
            <StatItem icon={Code} value={Math.floor(codePoints)} label="Code" color="text-indigo-400" />
            <StatItem icon={PenTool} value={Math.floor(designPoints)} label="Design" color="text-pink-400" />
          </div>
          <div className="flex-1 flex justify-center mx-4">
            <div className="bg-gray-900/80 px-4 py-1 rounded-full border border-blue-500/30 flex items-center gap-3 text-xs">
              <span className="text-blue-400 font-bold uppercase">{currentStage.title}</span>
              <div className="w-px h-4 bg-gray-700" />
              {currentStage.goals.map((g, i) => {
                let achieved = false;
                if (g.type === 'users') achieved = users >= g.target;
                if (g.type === 'code') achieved = codePoints >= g.target;
                if (g.type === 'cash') achieved = cash >= g.target;
                if (g.type === 'project') achieved = projectsUnlocked.includes(g.target);
                if (g.type === 'marketShare') achieved = marketSharePct >= g.target;
                if (g.type === 'techDebt') achieved = techDebt < g.target;
                return (
                  <span key={i} className={achieved ? 'text-green-400 line-through opacity-50' : 'text-yellow-300'}>
                    {achieved ? '✓' : '○'} {g.type === 'project' ? '研发产品' : `${g.target} ${g.type === 'marketShare' ? '%' : ''}`}
                  </span>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setSprintMode(!sprintMode)} className={`px-4 py-2 rounded font-bold transition-all text-sm ${sprintMode ? 'bg-red-600 animate-pulse' : 'bg-gray-700 hover:bg-gray-600'}`}>
              {sprintMode ? '🔥 996' : '⚡ 996'}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 relative bg-gray-900 p-4 overflow-hidden perspective-1000">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        {floaters.map((f) => (
          <div key={f.id} className={`absolute z-50 pointer-events-none animate-float-up font-bold ${f.color}`} style={{ left: `${f.x}%`, top: `${f.y}%` }}>
            {f.text}
          </div>
        ))}
        {ddosActive && (
          <div className="absolute inset-0 z-40 bg-red-900/20 pointer-events-none animate-pulse-fast border-4 border-red-600/50">
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-600 text-white px-6 py-2 rounded shadow-lg font-bold animate-bounce">防御攻击！拦截数据包！</div>
          </div>
        )}
        {ddosPackets.map((p) => (
          <button
            key={p.id}
            onClick={() => handleDdosPacketClick(p.id)}
            className="absolute z-50 w-12 h-12 bg-red-600 rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-transform shadow-[0_0_15px_rgba(220,38,38,0.8)] cursor-crosshair"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            <ShieldAlert size={24} className="text-white animate-spin-slow" />
          </button>
        ))}

        <div className="relative z-10 w-full h-full max-w-6xl mx-auto grid grid-cols-12 gap-4">
          <div className="col-span-8 grid grid-cols-3 gap-4 content-start p-4">
            {employees.map((emp) => {
              const typeInfo = EMPLOYEE_TYPES[emp.type];
              return (
                <div
                  key={emp.id}
                  onClick={() => handleEmployeeClick(emp)}
                  className={`relative h-32 bg-gray-800 rounded-xl border-b-4 flex flex-col items-center justify-center cursor-pointer transition-all hover:-translate-y-1 hover:shadow-xl group ${
                    emp.isPoached
                      ? 'border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.4)] animate-pulse'
                      : emp.state === 'sleeping'
                      ? 'border-red-500 opacity-80'
                      : emp.state === 'idea'
                      ? 'border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.3)]'
                      : 'border-gray-700'
                  }`}
                >
                  <div className="absolute -top-3 -right-3 z-20">
                    {emp.isPoached && (
                      <div className="bg-purple-600 text-white p-2 rounded-full shadow-lg flex items-center gap-1 animate-bounce">
                        <Briefcase size={14} />
                        <span className="text-xs font-bold whitespace-nowrap">${RETENTION_COST}</span>
                      </div>
                    )}
                    {!emp.isPoached && emp.state === 'sleeping' && (
                      <div className="bg-white text-gray-900 p-2 rounded-full shadow-lg animate-bounce">
                        <span className="font-bold">Zzz</span>
                      </div>
                    )}
                    {!emp.isPoached && emp.state === 'idea' && (
                      <div className="bg-yellow-400 text-gray-900 p-2 rounded-full shadow-lg animate-pulse">
                        <Lightbulb size={20} fill="currentColor" />
                      </div>
                    )}
                  </div>
                  <div className={`p-3 rounded-full bg-gray-700 mb-2 ${emp.type === 'OPS' ? 'bg-green-900/30' : ''}`}>
                    {emp.isPoached ? (
                      <Briefcase className="text-purple-400" />
                    ) : emp.state === 'sleeping' ? (
                      <Smartphone className="text-gray-400" />
                    ) : (
                      <typeInfo.icon className={typeInfo.color} size={32} />
                    )}
                  </div>
                  <div className="text-xs text-gray-400 font-bold">{emp.isPoached ? '被挖角中!' : typeInfo.label}</div>
                  <div className="w-20 h-1.5 bg-gray-700 mt-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-100 ${emp.isPoached ? 'bg-purple-500' : typeInfo.color.replace('text', 'bg')}`}
                      style={{ width: `${emp.isPoached ? emp.poachTimer : emp.progress}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {employees.length < 12 && (
              <div className="h-32 border-2 border-dashed border-gray-700 rounded-xl flex items-center justify-center text-gray-600">
                <span className="text-sm">空闲工位</span>
              </div>
            )}
          </div>

          <div className="col-span-4 flex flex-col justify-end p-4">
            <div
              onClick={handleServerClick}
              className={`relative w-full h-96 bg-gray-800 rounded-lg border-4 transition-all cursor-pointer overflow-hidden group ${
                isServerDown ? 'border-red-600 bg-red-900/20' : 'border-gray-600 hover:border-blue-400'
              }`}
            >
              <div className="absolute inset-0 flex flex-col justify-around p-4 opacity-50">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-4 bg-gray-900 rounded flex items-center gap-1 px-2">
                    <div className={`w-2 h-2 rounded-full ${isServerDown ? 'bg-red-500' : 'bg-green-500 animate-pulse'}`} />
                    <div className={`w-2 h-2 rounded-full ${isServerDown ? 'bg-red-500' : 'bg-green-500 animate-pulse'} delay-75`} />
                    <div className={`w-2 h-2 rounded-full ${isServerDown ? 'bg-red-500' : 'bg-green-500 animate-pulse'} delay-150`} />
                  </div>
                ))}
              </div>
              {(serverTemp > 80 || isServerDown) && <div className="absolute inset-0 bg-gradient-to-t from-red-500/20 to-transparent animate-pulse pointer-events-none" />}

              {techDebt > 0 && (
                <div className="absolute top-0 right-0 bg-yellow-900/80 text-yellow-200 text-xs px-2 py-1 rounded-bl border-l border-b border-yellow-700 z-10">
                  ⚠️ 技术债: {techDebt.toFixed(0)}%
                </div>
              )}

              <div className="absolute bottom-0 w-full bg-black/80 backdrop-blur p-4 border-t border-gray-700">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold text-gray-300">SERVER</span>
                  <span className={`text-xl font-mono font-bold ${serverTemp > 80 ? 'text-red-500 animate-pulse' : 'text-green-400'}`}>
                    {isServerDown ? 'ERROR' : `${serverTemp.toFixed(1)}°C`}
                  </span>
                </div>
                <div className="relative w-full h-3 bg-gray-700 rounded-full overflow-hidden">
                  <div className="absolute right-0 top-0 h-full bg-gray-500 opacity-50 striped-bg" style={{ width: `${techDebt}%` }} />
                  <div className={`absolute left-0 top-0 h-full transition-all duration-300 ${serverTemp > 80 ? 'bg-red-500' : 'bg-blue-400'}`} style={{ width: `${(serverTemp / MAX_TEMP) * 100}%` }} />
                </div>
                <div className="mt-2 text-xs text-center text-gray-500">{isServerDown ? '重启中...' : '点击降温'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="h-64 bg-gray-800 border-t border-gray-700 grid grid-cols-4 divide-x divide-gray-700 z-30">
        <div className="p-3 flex flex-col overflow-y-auto">
          <h3 className="font-bold text-gray-300 mb-2 flex items-center gap-2 text-sm">
            <UserPlus size={14} /> 招聘
          </h3>
          <div className="space-y-1">
            <HireButton type="DEV" cost={500} onHire={() => handleHire('DEV')} cash={cash} />
            <HireButton type="DESIGN" cost={500} onHire={() => handleHire('DESIGN')} cash={cash} />
            <HireButton type="OPS" cost={600} onHire={() => handleHire('OPS')} cash={cash} />
          </div>
        </div>

        <div className="p-3 flex flex-col overflow-y-auto">
          <h3 className="font-bold text-gray-300 mb-2 flex items-center gap-2 text-sm">
            <Cpu size={14} /> 研发与维护
          </h3>
          <div className="space-y-2">
            <button
              onClick={handleRefactor}
              disabled={techDebt === 0 || codePoints < 100}
              className={`w-full p-2 rounded flex items-center justify-between border ${
                techDebt > 0 ? 'bg-orange-900/30 border-orange-700 text-orange-200 hover:bg-orange-900/50' : 'bg-gray-800 border-gray-700 text-gray-500 opacity-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <Wrench size={16} />
                <div className="text-left">
                  <div className="text-xs font-bold">代码重构</div>
                  <div className="text-[10px] opacity-80">消除技术债</div>
                </div>
              </div>
              <div className="text-xs font-mono">-100 Code</div>
            </button>
            {PROJECTS.map((proj) => {
              const isUnlocked = projectsUnlocked.includes(proj.id);
              const canAfford = codePoints >= proj.costCode && designPoints >= proj.costDesign;
              return (
                <button
                  key={proj.id}
                  disabled={isUnlocked || !canAfford}
                  onClick={() => handleProjectUnlock(proj)}
                  className={`w-full p-2 rounded text-left border text-xs transition-all ${
                    isUnlocked
                      ? 'bg-green-900/20 border-green-800 text-green-400'
                      : canAfford
                      ? 'bg-gray-700 border-gray-600 hover:bg-gray-600 text-white'
                      : 'bg-gray-800 border-gray-700 text-gray-500 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="flex justify-between font-bold">
                    <span>{proj.name}</span>
                    {isUnlocked && <span>✓</span>}
                  </div>
                  {!isUnlocked && (
                    <div className="mt-1 flex gap-2 font-mono opacity-80">
                      <span>C:{proj.costCode}</span>
                      <span>D:{proj.costDesign}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-3 flex flex-col overflow-y-auto">
          <h3 className="font-bold text-gray-300 mb-2 flex items-center gap-2 text-sm">
            <Megaphone size={14} /> 营销策略
          </h3>
          {currentStage.features.competition ? (
            <div className="space-y-1">
              {MARKETING_STRATEGIES.map((st) => (
                <button
                  key={st.id}
                  onClick={() => setMarketingStrategy(st.id)}
                  className={`w-full flex items-center justify-between p-2 rounded border transition-all text-xs ${
                    marketingStrategy === st.id ? 'bg-blue-600 border-blue-400 text-white shadow-lg scale-105' : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  <div className="font-bold">{st.label}</div>
                  <div className={`font-mono ${marketingStrategy === st.id ? 'text-white' : 'text-gray-400'}`}>${st.cost}/s</div>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-xs text-gray-500 italic p-4 text-center border border-gray-700 border-dashed rounded">营销功能将在下一阶段解锁</div>
          )}
        </div>

        <div className="p-3 flex flex-col">
          <h3 className="font-bold text-gray-300 mb-2 flex items-center gap-2 text-sm">
            <Target size={14} /> 财务
          </h3>
          <div className="bg-gray-700/50 p-2 rounded space-y-1 text-xs">
            <div className="flex justify-between text-gray-400">
              <span>收入</span>
              <span className="text-green-400">+${currentIncome.toFixed(1)}/s</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>薪资</span>
              <span className="text-red-400">-${currentSalaryCost.toFixed(1)}/s</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>运维</span>
              <span className="text-red-400">-${currentServerCost.toFixed(1)}/s</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>营销</span>
              <span className="text-red-400">-${currentMarketingCost.toFixed(1)}/s</span>
            </div>
            <div className="border-t border-gray-600 mt-1 pt-1 flex justify-between font-bold">
              <span>净利</span>
              <span className={netProfit >= 0 ? 'text-green-400' : 'text-red-500 animate-pulse'}>
                {netProfit >= 0 ? '+' : ''}
                {netProfit.toFixed(1)}/s
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatItem({ icon: Icon, value, label, color }) {
  return (
    <div className="flex items-center gap-2 min-w-[60px]">
      <div className={`p-1.5 rounded bg-gray-700 ${color}`}>
        <Icon size={16} />
      </div>
      <div>
        <div className="text-[10px] text-gray-400">{label}</div>
        <div className="font-bold font-mono leading-none text-sm">{value}</div>
      </div>
    </div>
  );
}

function HireButton({ type, cost, onHire, cash }) {
  const info = EMPLOYEE_TYPES[type];
  const canAfford = cash >= cost;
  return (
    <button
      disabled={!canAfford}
      onClick={onHire}
      className={`w-full flex items-center justify-between p-1.5 rounded border transition-all ${
        canAfford ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' : 'opacity-50 cursor-not-allowed border-gray-700'
      }`}
    >
      <div className="flex items-center gap-2">
        <info.icon size={16} className={info.color} />
        <div className="text-left">
          <div className="text-xs font-bold text-gray-200">{info.label}</div>
          <div className="text-[10px] text-gray-500">${cost}</div>
        </div>
      </div>
      <div className="text-green-400 font-bold text-xs">+</div>
    </button>
  );
}


