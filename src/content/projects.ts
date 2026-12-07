import type { Project } from './profile';

export const projects = [
  {
    slug: 'fraud-detection-platform',
    content: {
      en: {
        name: 'Fraud Detection Platform',
        summary:
          'Event-driven fraud detection and risk analysis platform for financial operations, featuring explainable risk scoring, automated alerts and auditable investigation workflows.',
      },
      pl: {
        name: 'Fraud Detection Platform',
        summary:
          'Platforma wykrywania nadużyć i analizy ryzyka w operacjach finansowych, oparta na zdarzeniach, z wyjaśnialną oceną ryzyka, automatycznymi alertami i audytowalnymi procesami analizy spraw.',
      },
    },
    technologies: [
      'Java',
      'JavaScript',
      'Python',
      'Spring Boot',
      'Maven',
      'Kafka',
      'Redis',
      'MongoDB',
      'React',
      'Docker Compose',
      'Keycloak/OIDC',
      'Prometheus',
      'Grafana',
      'Testcontainers',
    ],
    repositoryUrl: 'https://github.com/MiloszPodsiadly/fraud-detection-platform',
    asset: '/assets/projects/fraud-emblem.webp',
  },
  {
    slug: 'stockrescue-ai',
    content: {
      en: {
        name: 'StockRescue AI',
        summary:
          'Inventory management platform designed to help retailers reduce food waste, optimize stock allocation and improve inventory decisions.',
      },
      pl: {
        name: 'StockRescue AI',
        summary:
          'Platforma zarządzania zapasami projektowana z myślą o ograniczaniu marnowania żywności, optymalizacji rozmieszczenia towarów i wspieraniu decyzji dotyczących zapasów w handlu detalicznym.',
      },
    },
    technologies: [
      'Java',
      'TypeScript',
      'Python',
      'Spring Boot',
      'React',
      'Tailwind CSS',
      'Apache Kafka',
      'PostgreSQL',
      'Flyway',
      'Docker Compose',
      'Gradle',
      'Spring Security',
      'Testcontainers',
      'Playwright',
    ],
    repositoryUrl: 'https://github.com/MiloszPodsiadly/StockRescue',
    asset: '/assets/projects/stock-emblem.webp',
  },
  {
    slug: 'toolycity',
    content: {
      en: {
        name: 'ToolyCity',
        summary:
          'Real-time urban mobility platform designed to integrate public transport data across multiple cities, with vehicle tracking, interactive maps and transit information.',
      },
      pl: {
        name: 'ToolyCity',
        summary:
          'Platforma mobilności miejskiej projektowana z myślą o integracji danych transportu publicznego z wielu miast, śledzeniu pojazdów, interaktywnych mapach i informacjach o komunikacji.',
      },
    },
    technologies: [
      'Scala',
      'Cats Effect',
      'TypeScript',
      'React',
      'MapLibre GL JS',
      'PostgreSQL',
      'PostGIS',
      'Apache Kafka',
      'Redis',
      'Flyway',
      'sbt',
      'Docker Compose',
      'Testcontainers',
    ],
    repositoryUrl: 'https://github.com/MiloszPodsiadly/ToolyCity',
    asset: '/assets/projects/toolycity-emblem.webp',
  },
  {
    slug: 'chess-project',
    content: {
      en: {
        name: 'Chess Project',
        summary:
          'Where strategy meets tradition. Every move matters. Shape the game with precision.',
      },
      pl: {
        name: 'Chess Project',
        summary:
          'Tu strategia spotyka się z tradycją. Każdy ruch ma znaczenie. Kształtuj grę z precyzją.',
      },
    },
    technologies: [
      'Java',
      'TypeScript',
      'Angular',
      'Spring Boot',
      'Stockfish',
      'Chess.js',
      'WebSocket/STOMP',
      'PostgreSQL',
      'Spring Security',
      'Flyway',
      'Docker Compose',
      'Gradle',
      'Nginx',
      'JUnit 5',
      'Playwright',
    ],
    repositoryUrl: 'https://github.com/MiloszPodsiadly/chess-project',
    asset: '/assets/projects/chess-emblem.webp',
  },
  {
    slug: 'library',
    content: {
      en: {
        name: 'Library',
        summary:
          'An independently built Java backend developed while learning application architecture, data persistence and backend development.',
      },
      pl: {
        name: 'Library',
        summary:
          'Samodzielnie zbudowany backend w Javie, rozwijany podczas nauki architektury aplikacji, trwałego zapisu danych i tworzenia systemów backendowych.',
      },
    },
    technologies: [
      'Java',
      'Spring Boot',
      'Spring Data JPA',
      'Hibernate',
      'MySQL',
      'Spring Security',
      'REST API',
      'H2 Database',
      'Docker Compose',
      'Gradle',
      'JUnit',
      'Mockito',
      'Lombok',
    ],
    repositoryUrl: 'https://github.com/MiloszPodsiadly/Library',
    asset: '/assets/projects/library-emblem.webp',
  },
] as const satisfies readonly Project[];
