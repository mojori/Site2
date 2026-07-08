import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useEffect, useMemo, useState, type ReactNode } from "react";

type Task = {
  title: string;
  text: string;
};

type SkillGroup = {
  title: string;
  text: string;
  items: string[];
};

type RequirementQuestion = {
  id: string;
  text: string;
  good: boolean;
  feedback: string;
};

type FitQuestion = {
  id: string;
  text: string;
  points: number;
};

type ProjectAction = {
  id: string;
  title: string;
  text: string;
  clarity: number;
  risk: number;
  trust: number;
};

type ProjectStats = {
  clarity: number;
  risk: number;
  trust: number;
  time: number;
};

type HamsterMood = "smart" | "panic" | "happy" | "writing" | "angry" | "brain";

const tasks: Task[] = [
  {
    title: "Собирать требования",
    text: "Проводить встречи, задавать уточняющие вопросы и отделять реальные потребности от общих пожеланий.",
  },
  {
    title: "Описывать процессы",
    text: "Показывать, кто что делает, где появляются данные и какие шаги нужны для результата.",
  },
  {
    title: "Проектировать логику",
    text: "Продумывать статусы, роли пользователей, условия, исключения и поведение системы.",
  },
  {
    title: "Работать с данными",
    text: "Разбираться, какие данные нужны, откуда они берутся и как проходят через систему.",
  },
  {
    title: "Писать документацию",
    text: "Готовить пользовательские сценарии, спецификации, схемы интеграций и описания API.",
  },
  {
    title: "Поддерживать команду",
    text: "Объяснять требования разработчикам, помогать тестировщикам и быстро уточнять спорные моменты.",
  },
];

const skillGroups: SkillGroup[] = [
  {
    title: "Hard skills",
    text: "Инструменты и знания, которые помогают описывать систему точно и проверяемо.",
    items: ["SQL и базы данных", "UML / BPMN", "REST API", "JSON и XML", "Интеграции", "Техническая документация", "Основы тестирования"],
  },
  {
    title: "Soft skills",
    text: "Навыки, без которых сложно понять задачу, защитить решение и не потерять детали.",
    items: ["Коммуникация", "Критическое мышление", "Внимательность", "Структурность", "Переговоры", "Ответственность", "Умение объяснять"],
  },
];

const careerSteps: Task[] = [
  {
    title: "Понять основы IT",
    text: "Разобраться, как устроены сайты, приложения, базы данных, клиент-серверная архитектура и жизненный цикл разработки.",
  },
  {
    title: "Освоить аналитику",
    text: "Научиться писать требования, строить простые схемы процессов, описывать роли, сценарии и бизнес-правила.",
  },
  {
    title: "Сделать портфолио",
    text: "Взять учебный кейс: например, сервис записи на прием, интернет-магазин или личный кабинет, и описать его как аналитик.",
  },
  {
    title: "Искать практику",
    text: "Откликаться на стажировки, junior-вакансии и проектные роли, где нужны внимательность, логика и желание разбираться.",
  },
];

const dayItems = [
  ["09:30", "Проверка сообщений, задач и вопросов от разработчиков или тестировщиков."],
  ["11:00", "Встреча с заказчиком: уточнение процесса, ограничений и ожидаемого результата."],
  ["13:30", "Описание требований: сценарии, схемы, правила обработки данных и исключения."],
  ["16:00", "Обсуждение с командой разработки: что понятно, что рискованно, что нужно уточнить до реализации."],
  ["17:30", "Обновление документации, фиксация решений и подготовка вопросов на следующий день."],
];

const requirementQuestions: RequirementQuestion[] = [
  {
    id: "users",
    text: "Кто будет пользоваться личным кабинетом и какие роли у этих пользователей?",
    good: true,
    feedback: "Да. Без ролей и типов пользователей невозможно описать сценарии и права доступа.",
  },
  {
    id: "actions",
    text: "Какие действия пользователь должен выполнять в личном кабинете?",
    good: true,
    feedback: "Да. Это переводит общую идею в конкретные функции.",
  },
  {
    id: "color",
    text: "Какой оттенок синего больше понравится директору?",
    good: false,
    feedback: "Скорее нет. Вопрос про визуальный вкус не помогает понять системные требования.",
  },
  {
    id: "data",
    text: "Какие данные нужно показывать, откуда они берутся и кто может их менять?",
    good: true,
    feedback: "Да. Аналитик должен понять данные, источники и правила изменения.",
  },
  {
    id: "deadline",
    text: "Можно просто сделать как у конкурентов?",
    good: false,
    feedback: "Нет. Такое сравнение слишком размыто: нужно разбирать конкретные сценарии и ограничения.",
  },
  {
    id: "errors",
    text: "Что должно происходить, если пользователь ввёл неверные данные или сервис недоступен?",
    good: true,
    feedback: "Да. Хорошее требование описывает не только успешный сценарий, но и ошибки.",
  },
];

const fitQuestions: FitQuestion[] = [
  { id: "structure", text: "Мне нравится раскладывать сложную задачу на понятные части.", points: 2 },
  { id: "questions", text: "Я спокойно задаю уточняющие вопросы, даже если кажется, что всё уже понятно.", points: 2 },
  { id: "docs", text: "Мне несложно аккуратно записывать договорённости и правила.", points: 1 },
  { id: "people", text: "Мне интересно общаться с разными людьми и искать общий язык.", points: 2 },
  { id: "details", text: "Я замечаю противоречия и люблю проверять детали.", points: 2 },
  { id: "tech", text: "Мне интересно разбираться, как данные проходят через систему.", points: 1 },
];

const projectActions: ProjectAction[] = [
  {
    id: "users",
    title: "Уточнить пользователей",
    text: "Кто будет работать в системе и какие права нужны каждой роли?",
    clarity: 18,
    risk: -12,
    trust: 5,
  },
  {
    id: "scenario",
    title: "Описать главный сценарий",
    text: "От первого входа до результата: что делает пользователь и что отвечает система.",
    clarity: 22,
    risk: -14,
    trust: 3,
  },
  {
    id: "data",
    title: "Разобрать данные",
    text: "Какие данные показываем, откуда берём и кто может их менять.",
    clarity: 20,
    risk: -16,
    trust: 2,
  },
  {
    id: "errors",
    title: "Продумать ошибки",
    text: "Что будет, если внешний сервис недоступен или пользователь ввёл неверные данные.",
    clarity: 14,
    risk: -20,
    trust: 4,
  },
  {
    id: "handoff",
    title: "Сразу отдать в разработку",
    text: "Команда начнёт быстрее, но без деталей появятся переделки.",
    clarity: -8,
    risk: 22,
    trust: -8,
  },
  {
    id: "visual",
    title: "Обсуждать только дизайн",
    text: "Внешний вид важен, но он не заменяет правила, сценарии и данные.",
    clarity: 4,
    risk: 8,
    trust: -3,
  },
];

const mazeSize = 5;
const mazeRequirements = [2, 6, 12, 18];
const mazeRisks = [8, 16, 21];
const mazeFinish = 24;

const hamsterImages: Record<HamsterMood, string> = {
  smart: "/hamster-smart.png",
  panic: "/hamster-panic.png",
  happy: "/hamster-happy.png",
  writing: "/hamster-writing.png",
  angry: "/hamster-angry.png",
  brain: "/hamster-brain.png",
};

function App() {
  return (
    <>
      <ScrollAtmosphere />
      <Header />
      <main id="top">
        <Hero />
        <Reveal><About /></Reveal>
        <Reveal><Tasks /></Reveal>
        <Reveal><Skills /></Reveal>
        <Reveal><Career /></Reveal>
        <Reveal><DayInLife /></Reveal>
        <Reveal><Ertx /></Reveal>
        <Reveal><InteractiveSection /></Reveal>
      </main>
      <footer className="page footer">
        <span>Учебный сайт о профессии системного аналитика</span>
      </footer>
    </>
  );
}

function ScrollAtmosphere() {
  const { scrollYProgress } = useScroll();
  const background = useTransform(
    scrollYProgress,
    [0, 0.22, 0.48, 0.72, 1],
    [
      "radial-gradient(circle at 78% 22%, rgba(255,255,255,0.85), transparent 28rem), #f4f4f1",
      "radial-gradient(circle at 18% 20%, rgba(18,18,16,0.92), transparent 34rem), #171714",
      "radial-gradient(circle at 78% 32%, rgba(203,214,204,0.86), transparent 30rem), #edf0eb",
      "radial-gradient(circle at 22% 30%, rgba(8,8,8,0.92), transparent 34rem), #10100e",
      "radial-gradient(circle at 76% 18%, rgba(229,229,222,0.96), transparent 34rem), #f3f2ec",
    ],
  );
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <>
      <motion.div className="scroll-atmosphere" style={{ background }} />
      <motion.div className="scroll-progress" style={{ scaleX }} />
    </>
  );
}

function Reveal({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, filter: "blur(5px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: false, amount: 0.08, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function InteractiveSection() {
  return (
    <section className="page section tonal-dark interactive-scene" id="interactive">
      <div className="section-header">
        <h2>Интерактивы</h2>
        <p>Несколько форматов, чтобы позже выбрать самые удачные для финальной версии сайта.</p>
      </div>
      <div className="interactive-stack">
        <RequirementGame />
        <FitTest />
        <ChaosProjectGame />
        <AnalystRunnerGame />
      </div>
    </section>
  );
}

function Header() {
  const { scrollYProgress } = useScroll();
  const [darkNav, setDarkNav] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setDarkNav((latest > 0.18 && latest < 0.38) || latest > 0.58);
  });

  return (
    <header className={darkNav ? "page nav nav-dark" : "page nav"}>
      <a className="brand" href="#top" aria-label="К началу страницы">
        <span>sa</span>
      </a>
      <nav className="nav-links" aria-label="Разделы страницы">
        <a href="#about">Кто это</a>
        <a href="#tasks">Задачи</a>
        <a href="#skills">Навыки</a>
        <a href="#career">Старт</a>
        <a href="#day">День</a>
        <a href="#ertx">ЭРТХ</a>
        <a href="#interactive">Игра</a>
      </nav>
      <a className="nav-icon" href="#interactive" aria-label="Перейти к интерактивам">✱</a>
    </header>
  );
}

function Hero() {
  const { scrollYProgress } = useScroll();
  const visualY = useTransform(scrollYProgress, [0, 0.22], [0, -180]);
  const visualRotate = useTransform(scrollYProgress, [0, 0.22], [0, 10]);
  const noteOneX = useTransform(scrollYProgress, [0, 0.18], [0, -120]);
  const noteTwoX = useTransform(scrollYProgress, [0, 0.18], [0, 140]);
  const noteThreeY = useTransform(scrollYProgress, [0, 0.18], [0, 110]);

  return (
    <section className="page hero">
      <motion.div className="hero-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
        <h1>
          <span>системный</span>
          <span>аналитик</span>
        </h1>
        <TypedLead />
        <div className="actions">
          <a className="button primary" href="#about">разобраться</a>
          <a className="button secondary" href="#interactive">попробовать игру</a>
        </div>
      </motion.div>

      <motion.div className="hero-visual" aria-label="Мемный персонаж системного аналитика" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.08 }} style={{ y: visualY, rotate: visualRotate }}>
        <motion.div className="hamster-cutout" initial={{ opacity: 0, y: 30, rotate: 2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 0.72, delay: 0.18 }}>
          <img src="/meme-analyst.png" alt="Хомяк системного аналитика с рукой" />
        </motion.div>
        <motion.div className="floating-note note-one" style={{ x: noteOneX }}>
          <strong>business</strong>
          <span>цель и ограничения</span>
        </motion.div>
        <motion.div className="floating-note note-two" style={{ x: noteTwoX }}>
          <strong>system</strong>
          <span>сценарии и правила</span>
        </motion.div>
        <motion.div className="floating-note note-three" style={{ y: noteThreeY }}>
          <strong>team</strong>
          <span>понятная задача</span>
        </motion.div>
      </motion.div>

      <div className="hero-bottom">
        <span>требования</span>
        <span>процессы</span>
        <span>данные</span>
        <span>интеграции</span>
        <a href="#about">scroll down</a>
      </div>
    </section>
  );
}

function TypedLead() {
  const text = "Специалист, который переводит потребности бизнеса на понятный язык для команды разработки. Он описывает требования, продумывает логику системы и помогает создать работающий продукт.";
  const [visibleText, setVisibleText] = useState("");

  useEffect(() => {
    let index = 0;
    const interval = window.setInterval(() => {
      index += 1;
      setVisibleText(text.slice(0, index));

      if (index >= text.length) {
        window.clearInterval(interval);
      }
    }, 18);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <p className="lead typed-lead">
      {visibleText}
      <span className="typing-cursor" aria-hidden="true" />
    </p>
  );
}

function HamsterReaction({ mood, label }: { mood: HamsterMood; label: string }) {
  return (
    <motion.div className={`hamster-reaction ${mood}`} initial={{ opacity: 0, scale: 0.92, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.35 }}>
      <img src={hamsterImages[mood]} alt={label} />
      <span>{label}</span>
    </motion.div>
  );
}

function About() {
  return (
    <section className="page section tonal-light" id="about">
      <div className="section-header">
        <h2>Кто это простыми словами</h2>
        <p>Системный аналитик не просто пишет документы. Он помогает всем участникам проекта одинаково понимать задачу.</p>
      </div>
      <div className="glass simple-card">
        <p>
          Представим, что компании нужен новый сервис. Заказчик говорит: <span className="highlight">“хочу, чтобы было удобно и быстро”</span>.
          Разработчикам этого мало: им нужны правила, сценарии, данные, ошибки, ограничения и примеры.
          Системный аналитик выясняет детали, раскладывает задачу на понятные части и описывает, как именно должна работать система.
        </p>
      </div>
    </section>
  );
}

function Tasks() {
  return (
    <section className="page section tonal-dark" id="tasks">
      <div className="section-header">
        <h2>Рабочие задачи</h2>
        <p>В работе аналитика много общения, логики, схем и проверки деталей.</p>
      </div>
      <div className="task-grid">
        {tasks.map((task, index) => (
          <article className="task" key={task.title}>
            <span className="task-number">{index + 1}</span>
            <h3>{task.title}</h3>
            <p>{task.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section className="page section tonal-sage" id="skills">
      <div className="section-header">
        <h2>Hard skills и soft skills</h2>
        <p>Профессия стоит на двух опорах: техническое мышление и умение договариваться с людьми.</p>
      </div>
      <div className="skills">
        {skillGroups.map((group) => (
          <article className="skill-card" key={group.title}>
            <h3>{group.title}</h3>
            <p>{group.text}</p>
            <ul className="skill-list">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

function Career() {
  return (
    <section className="page section tonal-light" id="career">
      <div className="section-header">
        <h2>Как начать студенту</h2>
        <p>Войти в профессию можно без большого опыта, если постепенно собрать базу и показать практику.</p>
      </div>
      <div className="career">
        {careerSteps.map((step) => (
          <article className="step" key={step.title}>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function DayInLife() {
  return (
    <section className="page section tonal-dark" id="day">
      <div className="section-header">
        <h2>Один день из жизни</h2>
        <p>День редко состоит из одной задачи: аналитик постоянно переключается между людьми, документами и деталями системы.</p>
      </div>
      <div className="day">
        <div className="day-feature">
          <h3>Главная цель дня</h3>
          <p>Сделать неопределенность меньше: уточнить спорные места, записать решения и передать команде понятный план.</p>
        </div>
        <div className="timeline">
          {dayItems.map(([time, text]) => (
            <div className="day-item" key={time}>
              <strong className="time">{time}</strong>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Ertx() {
  return (
    <section className="page section tonal-sage" id="ertx">
      <div className="section-header">
        <h2>ЭР-Телеком как цифровая компания</h2>
        <p>Холдинг развивает не только связь, но и инфраструктурные IT-сервисы для городов, бизнеса и промышленности.</p>
      </div>
      <div className="ertx-profile">
        <article className="ertx-main glass">
          <span className="eyebrow">Дом.ру / Дом.ру Бизнес</span>
          <h3>От провайдера к инфраструктурному IT-холдингу</h3>
          <p>
            Миссия компании — делать информацию доступной, общение приятным, а изучение мира лёгким.
            Стратегический фокус — цифровое лидерство: сети, IoT, дата-центры, видеоаналитика и решения под задачи клиентов.
          </p>
        </article>
        <article className="importance-card">
          <span className="icon">01</span>
          <h3>Крупные проекты</h3>
          <p>IoT-сеть LoRaWAN, умные города, городские Wi‑Fi сети, видеоаналитика, промышленная цифровизация и ЦОД «ЭРмак».</p>
        </article>
        <article className="importance-card">
          <span className="icon">02</span>
          <h3>Сильные стороны</h3>
          <p>Собственная инфраструктура, оптические сети, открытые IoT-протоколы, решения end-to-end и кастомизация под бизнес.</p>
        </article>
        <article className="importance-card">
          <span className="icon">03</span>
          <h3>Зачем нужен аналитик</h3>
          <p>Он связывает бизнес, данные, интеграции и команды разработки, чтобы сложные цифровые сервисы работали предсказуемо.</p>
        </article>
      </div>
    </section>
  );
}

function RequirementGame() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  const selectedQuestions = useMemo(
    () => requirementQuestions.filter((question) => selectedIds.includes(question.id)),
    [selectedIds],
  );

  const correctSelected = selectedQuestions.filter((question) => question.good).length;
  const wrongSelected = selectedQuestions.filter((question) => !question.good).length;
  const missedGood = requirementQuestions.filter((question) => question.good && !selectedIds.includes(question.id)).length;
  const maxScore = requirementQuestions.filter((question) => question.good).length;
  const score = Math.max(0, correctSelected - wrongSelected);

  function toggleQuestion(id: string) {
    setChecked(false);
    setSelectedIds((current) => (
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : [...current, id]
    ));
  }

  function resetGame() {
    setSelectedIds([]);
    setChecked(false);
  }

  return (
    <article>
      <div className="mini-header">
        <span className="mini-index">01</span>
        <div>
          <h3>Собери требования</h3>
          <p>Выбери вопросы, которые аналитик должен задать перед разработкой личного кабинета.</p>
        </div>
      </div>
      <div className="game glass">
        <div className="game-brief">
          <p className="eyebrow">Ситуация от заказчика</p>
          <h3>“Нам нужен удобный личный кабинет для пользователей”</h3>
          <p>
            Фраза звучит понятно, но для разработки в ней слишком мало конкретики.
            Твоя задача: выбрать вопросы, которые помогут превратить идею в требования.
          </p>
          <div className="score-card">
            <span>Выбрано: {selectedIds.length}</span>
            <strong>{checked ? `${score} / ${maxScore} баллов` : "Проверка после выбора"}</strong>
          </div>
        </div>

        <div className="question-list">
          {requirementQuestions.map((question) => {
            const isSelected = selectedIds.includes(question.id);
            const resultClass = checked
              ? question.good
                ? "good"
                : isSelected
                  ? "bad"
                  : ""
              : "";

            return (
              <button
                className={`question-card ${isSelected ? "selected" : ""} ${resultClass}`}
                key={question.id}
                type="button"
                onClick={() => toggleQuestion(question.id)}
              >
                <span className="question-check">{isSelected ? "✓" : "+"}</span>
                <span>{question.text}</span>
              </button>
            );
          })}
        </div>

        <div className="game-actions">
          <button className="button primary" type="button" onClick={() => setChecked(true)} disabled={selectedIds.length === 0}>
            Проверить выбор
          </button>
          <button className="button secondary" type="button" onClick={resetGame}>
            Сбросить
          </button>
        </div>

        {checked && (
          <motion.div className="game-result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="result-with-reaction">
              <div>
                <h3>{score >= maxScore - 1 && missedGood === 0 ? "Отличный набор вопросов" : "Разбор выбора"}</h3>
                <p>
                  Хороший аналитик уточняет роли, действия, данные и ошибки. Так команда понимает не только “что сделать”,
                  но и как система должна вести себя в реальных ситуациях.
                </p>
              </div>
              <HamsterReaction mood={score >= maxScore - 1 && missedGood === 0 ? "smart" : "panic"} label={score >= maxScore - 1 && missedGood === 0 ? "аналитик доволен" : "требования в огне"} />
            </div>
            <div className="feedback-grid">
              {requirementQuestions.map((question) => (
                <div className="feedback-item" key={question.id}>
                  <strong>{question.good ? "Полезный вопрос" : "Слабый вопрос"}</strong>
                  <p>{question.feedback}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </article>
  );
}

function FitTest() {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const score = fitQuestions.reduce((total, question) => total + (answers[question.id] ? question.points : 0), 0);
  const maxScore = fitQuestions.reduce((total, question) => total + question.points, 0);
  const finished = Object.keys(answers).length === fitQuestions.length;
  const result = score >= 8
    ? "Похоже, роль системного аналитика тебе близка."
    : score >= 5
      ? "Есть хорошая база, стоит попробовать учебный проект."
      : "Начни с основ IT, коммуникации и структурирования задач.";

  return (
    <article>
      <div className="mini-header">
        <span className="mini-index">02</span>
        <div>
          <h3>Подходит ли тебе роль аналитика?</h3>
          <p>Быстрый опрос про привычки, которые помогают в профессии.</p>
        </div>
      </div>
      <div className="panel-grid glass">
        <div className="compact-list">
          {fitQuestions.map((question) => (
            <div className="choice-row" key={question.id}>
              <p>{question.text}</p>
              <div className="choice-buttons">
                <button className={answers[question.id] === true ? "choice active" : "choice"} type="button" onClick={() => setAnswers({ ...answers, [question.id]: true })}>Да</button>
                <button className={answers[question.id] === false ? "choice active" : "choice"} type="button" onClick={() => setAnswers({ ...answers, [question.id]: false })}>Нет</button>
              </div>
            </div>
          ))}
        </div>
        <div className="result-card">
          <HamsterReaction mood={finished ? (score >= 8 ? "brain" : score >= 5 ? "writing" : "happy") : "smart"} label={finished ? "вердикт хомяка" : "думает"} />
          <span>Результат</span>
          <strong>{score} / {maxScore}</strong>
          <p>{finished ? result : "Ответь на все вопросы, чтобы увидеть вывод."}</p>
        </div>
      </div>
    </article>
  );
}

function clampStat(value: number) {
  return Math.min(100, Math.max(0, value));
}

function ChaosProjectGame() {
  const initialStats: ProjectStats = { clarity: 25, risk: 65, trust: 58, time: 6 };
  const [stats, setStats] = useState<ProjectStats>(initialStats);
  const [usedActions, setUsedActions] = useState<string[]>([]);
  const [lastAction, setLastAction] = useState<string>("Выбери действие аналитика. Каждый ход тратит время.");

  const finished = stats.time === 0 || (stats.clarity >= 85 && stats.risk <= 20);
  const result = stats.clarity >= 75 && stats.risk <= 30
    ? "Проект спасён: команда понимает, что делать, а риски под контролем."
    : stats.clarity >= 55
      ? "Проект можно запускать, но часть требований ещё рискованная."
      : "Команда всё ещё в тумане: нужно больше уточнений до разработки.";

  function applyAction(action: ProjectAction) {
    if (finished || usedActions.includes(action.id)) {
      return;
    }

    setStats((current) => ({
      clarity: clampStat(current.clarity + action.clarity),
      risk: clampStat(current.risk + action.risk),
      trust: clampStat(current.trust + action.trust),
      time: Math.max(0, current.time - 1),
    }));
    setUsedActions((current) => [...current, action.id]);
    setLastAction(action.text);
  }

  function restart() {
    setStats(initialStats);
    setUsedActions([]);
    setLastAction("Выбери действие аналитика. Каждый ход тратит время.");
  }

  return (
    <article>
      <div className="mini-header">
        <span className="mini-index">03</span>
        <div>
          <h3>Спаси проект от хаоса</h3>
          <p>Управляй требованиями, рисками, доверием и временем. Цель: подготовить проект к разработке без тумана.</p>
        </div>
      </div>
      <div className="chaos-game glass">
        <div className="project-dashboard">
          <StatBar label="Понятность требований" value={stats.clarity} />
          <StatBar label="Риски" value={stats.risk} danger />
          <StatBar label="Доверие заказчика" value={stats.trust} />
          <div className="turns-card">
            <span>Осталось ходов</span>
            <strong>{stats.time}</strong>
          </div>
          <div className="project-message">
            <strong>{finished ? "Итог" : "Последствие действия"}</strong>
            <p>{finished ? result : lastAction}</p>
            <HamsterReaction mood={finished ? (stats.clarity >= 75 && stats.risk <= 30 ? "smart" : "angry") : stats.risk > 70 ? "panic" : "writing"} label={finished ? "финальная реакция" : "реакция на ход"} />
          </div>
        </div>
        <div className="project-actions">
          {projectActions.map((action) => (
            <button
              className={usedActions.includes(action.id) ? "project-action used" : "project-action"}
              disabled={finished || usedActions.includes(action.id)}
              key={action.id}
              type="button"
              onClick={() => applyAction(action)}
            >
              <strong>{action.title}</strong>
              <span>{action.text}</span>
            </button>
          ))}
          <button className="button secondary" type="button" onClick={restart}>Начать заново</button>
        </div>
      </div>
    </article>
  );
}

function StatBar({ label, value, danger = false }: { label: string; value: number; danger?: boolean }) {
  const fill = danger ? 100 - value : value;

  return (
    <div className="stat-bar">
      <div>
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>
      <div className={danger ? "bar danger" : "bar"}>
        <span style={{ width: `${fill}%` }} />
      </div>
    </div>
  );
}

function AnalystRunnerGame() {
  const [position, setPosition] = useState(0);
  const [collected, setCollected] = useState<number[]>([]);
  const [riskHits, setRiskHits] = useState(0);
  const collectedAll = collected.length === mazeRequirements.length;
  const won = position === mazeFinish && collectedAll;

  function move(deltaX: number, deltaY: number) {
    if (won) {
      return;
    }

    const x = position % mazeSize;
    const y = Math.floor(position / mazeSize);
    const nextX = x + deltaX;
    const nextY = y + deltaY;

    if (nextX < 0 || nextX >= mazeSize || nextY < 0 || nextY >= mazeSize) {
      return;
    }

    const nextPosition = nextY * mazeSize + nextX;
    setPosition(nextPosition);

    if (mazeRequirements.includes(nextPosition) && !collected.includes(nextPosition)) {
      setCollected((current) => [...current, nextPosition]);
    }

    if (mazeRisks.includes(nextPosition)) {
      setRiskHits((current) => current + 1);
    }
  }

  function restart() {
    setPosition(0);
    setCollected([]);
    setRiskHits(0);
  }

  return (
    <article>
      <div className="mini-header">
        <span className="mini-index">04</span>
        <div>
          <h3>Маршрут аналитика</h3>
          <p>Управляй персонажем, собери 4 требования и дойди до релиза. Клетки с рисками лучше обходить.</p>
        </div>
      </div>
      <div className="runner-game glass">
        <div className="maze-board" aria-label="Игровое поле">
          {Array.from({ length: mazeSize * mazeSize }, (_, index) => {
            const isPlayer = position === index;
            const isRequirement = mazeRequirements.includes(index) && !collected.includes(index);
            const isCollected = mazeRequirements.includes(index) && collected.includes(index);
            const isRisk = mazeRisks.includes(index);
            const isFinish = index === mazeFinish;

            return (
              <div className={`maze-cell ${isRisk ? "risk" : ""} ${isFinish ? "finish" : ""}`} key={index}>
                {isPlayer && <span className="player">A</span>}
                {!isPlayer && isRequirement && <span className="requirement-token">R</span>}
                {!isPlayer && isCollected && <span className="collected-token">✓</span>}
                {!isPlayer && isRisk && <span className="risk-token">!</span>}
                {!isPlayer && isFinish && <span className="finish-token">REL</span>}
              </div>
            );
          })}
        </div>
        <div className="runner-panel">
          <div className="runner-stats">
            <div>
              <span>Требования</span>
              <strong>{collected.length} / {mazeRequirements.length}</strong>
            </div>
            <div>
              <span>Риски</span>
              <strong>{riskHits}</strong>
            </div>
          </div>
          <p className="runner-note">
            Сначала собери все требования R, потом иди на клетку REL. Если наступаешь на риск, счётчик растёт.
          </p>
          <div className="controls" aria-label="Управление персонажем">
            <button type="button" onClick={() => move(0, -1)}>Вверх</button>
            <div>
              <button type="button" onClick={() => move(-1, 0)}>Влево</button>
              <button type="button" onClick={() => move(1, 0)}>Вправо</button>
            </div>
            <button type="button" onClick={() => move(0, 1)}>Вниз</button>
          </div>
          {won && (
            <motion.div className="mini-result success" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <div className="result-with-reaction compact">
                <div>
                  <strong>Релиз готов</strong>
                  <p>Ты собрал требования и довёл задачу до финала. Рисков поймано: {riskHits}.</p>
                </div>
                <HamsterReaction mood={riskHits === 0 ? "happy" : "panic"} label={riskHits === 0 ? "чистый релиз" : "релиз выжил"} />
              </div>
            </motion.div>
          )}
          {!won && riskHits > 0 && (
            <HamsterReaction mood="angry" label="наступил на риск" />
          )}
          <button className="button secondary" type="button" onClick={restart}>Начать заново</button>
        </div>
      </div>
    </article>
  );
}

export default App;
