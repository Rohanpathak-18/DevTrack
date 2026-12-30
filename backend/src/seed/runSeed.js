import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { Category, Topic } from '../models/content.model.js';
import { buildArticle } from './articleContent.js';
const library = [
  {
    name: 'Data Structures & Algorithms',
    slug: 'dsa',
    description: 'Build problem solving foundations and reason about efficient solutions.',
    topics: [
      [
        'Arrays',
        'Store ordered values contiguously; use indexing for constant time access and scanning for linear searches.',
        'Beginner',
        35,
      ],
      [
        'Hashing',
        'Use hash maps and sets for fast average lookups, counting, and duplicate detection.',
        'Beginner',
        40,
      ],
      [
        'Two Pointers',
        'Move two indices through ordered data to solve pair and partition problems in linear time.',
        'Intermediate',
        35,
      ],
      [
        'Sliding Window',
        'Maintain a moving range to analyze contiguous sequences without recomputing each range.',
        'Intermediate',
        45,
      ],
      [
        'Binary Search',
        'Repeatedly halve a sorted search space; identify the invariant and boundary conditions.',
        'Intermediate',
        40,
      ],
      [
        'Linked Lists',
        'Understand node references, traversal, insertion, deletion, and cycle detection.',
        'Beginner',
        45,
      ],
      [
        'Stacks and Queues',
        'Use LIFO and FIFO structures for parsing, traversal, and scheduling.',
        'Beginner',
        35,
      ],
      [
        'Trees',
        'Model hierarchical data and learn traversals, balanced search trees, and recursion.',
        'Intermediate',
        60,
      ],
      [
        'Graphs',
        'Represent relationships with adjacency lists and explore BFS, DFS, and shortest paths.',
        'Advanced',
        70,
      ],
      [
        'Dynamic Programming',
        'Break overlapping subproblems into states, transitions, and base cases.',
        'Advanced',
        75,
      ],
    ],
  },
  {
    name: 'MERN Stack Development',
    slug: 'mern',
    description: 'Develop full stack applications with MongoDB, Express, React and Node.js.',
    topics: [
      [
        'JavaScript Essentials',
        'Review scope, functions, objects, arrays, promises, and the event loop.',
        'Beginner',
        50,
      ],
      [
        'ES6+ JavaScript',
        'Use modules, destructuring, async functions, and modern collection methods.',
        'Beginner',
        45,
      ],
      [
        'React Fundamentals',
        'Compose interfaces from components and render data declaratively.',
        'Beginner',
        60,
      ],
      [
        'React Hooks',
        'Manage state and side effects with useState, useEffect, and custom hooks.',
        'Intermediate',
        50,
      ],
      [
        'Node.js',
        'Run JavaScript on the server and work with modules, streams, and async I/O.',
        'Intermediate',
        55,
      ],
      [
        'Express REST APIs',
        'Organize middleware, routes, validation, and consistent error responses.',
        'Intermediate',
        55,
      ],
      [
        'MongoDB Modeling',
        'Design document collections, indexes, and references for common access patterns.',
        'Intermediate',
        55,
      ],
      [
        'Authentication',
        'Hash passwords, issue short lived credentials, and protect private routes.',
        'Intermediate',
        60,
      ],
    ],
  },
  {
    name: 'Database Management',
    slug: 'databases',
    description: 'Learn how databases store, retrieve, protect and scale information.',
    topics: [
      [
        'DBMS Fundamentals',
        'A DBMS provides durable storage, querying, concurrency control, and recovery.',
        'Beginner',
        30,
      ],
      [
        'SQL vs NoSQL',
        'Compare relational constraints and joins with flexible document data models.',
        'Beginner',
        35,
      ],
      [
        'Keys and Constraints',
        'Use primary keys for identity and foreign keys to enforce relationships.',
        'Beginner',
        30,
      ],
      [
        'SQL Joins',
        'Combine rows with inner, left, right, and full joins based on related keys.',
        'Intermediate',
        40,
      ],
      [
        'Normalization',
        'Reduce update anomalies by separating facts into well structured relations.',
        'Intermediate',
        45,
      ],
      [
        'Indexes',
        'Trade extra storage and write cost for faster reads on selected query patterns.',
        'Intermediate',
        40,
      ],
      [
        'Transactions and ACID',
        'Group operations atomically and reason about consistency and isolation.',
        'Advanced',
        55,
      ],
      [
        'MongoDB Aggregation',
        'Transform documents through composable stages such as match, group, and sort.',
        'Intermediate',
        50,
      ],
    ],
  },
  {
    name: 'Artificial Intelligence',
    slug: 'ai',
    description: 'Understand the ideas behind systems that learn from data.',
    topics: [
      [
        'Introduction to AI',
        'AI studies systems that perceive, reason, learn, and act toward objectives.',
        'Beginner',
        30,
      ],
      [
        'Machine Learning',
        'Learn how models infer patterns from examples and generalize to unseen data.',
        'Beginner',
        50,
      ],
      [
        'Neural Networks',
        'Build layered function approximators trained with gradients and backpropagation.',
        'Intermediate',
        60,
      ],
      [
        'Natural Language Processing',
        'Represent and analyze human language for classification, extraction, and generation.',
        'Intermediate',
        50,
      ],
    ],
  },
  {
    name: 'Generative AI',
    slug: 'genai',
    description: 'Explore language models and practical generative AI application patterns.',
    topics: [
      [
        'Large Language Models',
        'LLMs predict token sequences from context and gain capabilities from scale and training.',
        'Beginner',
        45,
      ],
      [
        'Prompt Engineering',
        'Specify task, context, constraints, and examples to guide model outputs.',
        'Beginner',
        35,
      ],
      [
        'Embeddings',
        'Map text to vectors so semantic similarity can support retrieval and clustering.',
        'Intermediate',
        45,
      ],
      [
        'Retrieval Augmented Generation',
        'Retrieve trusted context at query time and provide it to a language model.',
        'Intermediate',
        60,
      ],
      [
        'AI Agents',
        'Combine models with tools and bounded loops to complete multi step tasks.',
        'Advanced',
        60,
      ],
    ],
  },
  {
    name: 'System Design',
    slug: 'system-design',
    description: 'Design dependable services that meet product and scale requirements.',
    topics: [
      [
        'Client Server Architecture',
        'Separate clients from services that expose capabilities over a network.',
        'Beginner',
        35,
      ],
      [
        'HTTP and HTTPS',
        'Understand methods, status codes, headers, caching, and encrypted transport.',
        'Beginner',
        40,
      ],
      [
        'Load Balancing',
        'Distribute requests across healthy instances and define health checks.',
        'Intermediate',
        45,
      ],
      [
        'Caching',
        'Reduce latency and load by storing reusable results with clear invalidation rules.',
        'Intermediate',
        45,
      ],
      [
        'Rate Limiting',
        'Bound request rates with token bucket or sliding window strategies.',
        'Intermediate',
        40,
      ],
      [
        'Message Queues',
        'Decouple producers and consumers with durable asynchronous work queues.',
        'Advanced',
        50,
      ],
    ],
  },
  {
    name: 'DevOps & Cloud',
    slug: 'devops-cloud',
    description: 'Ship and operate software through automation, containers and cloud services.',
    topics: [
      [
        'Linux Fundamentals',
        'Navigate files, processes, permissions, pipes, and system logs.',
        'Beginner',
        45,
      ],
      [
        'Docker Containers',
        'Package an application and its dependencies into repeatable container images.',
        'Beginner',
        50,
      ],
      [
        'CI/CD',
        'Automate checks and releases so small changes can move safely to production.',
        'Intermediate',
        50,
      ],
      [
        'Kubernetes Basics',
        'Orchestrate containers with deployments, services, and declarative desired state.',
        'Advanced',
        60,
      ],
      [
        'AWS Fundamentals',
        'Learn core cloud concepts including compute, object storage, and identity.',
        'Beginner',
        50,
      ],
    ],
  },
  ...[
    [
      'Computer Networks',
      'networks',
      'Understand protocols, addressing, routing and reliable data transfer.',
      ['TCP and UDP', 'DNS and HTTP'],
    ],
    [
      'Operating Systems',
      'operating-systems',
      'Study processes, memory, filesystems and scheduling.',
      ['Processes and Threads', 'Virtual Memory'],
    ],
    [
      'Object-Oriented Programming',
      'oop',
      'Model software with objects, interfaces, composition and polymorphism.',
      ['Classes and Objects', 'Composition'],
    ],
    [
      'Computer Science Fundamentals',
      'cs-fundamentals',
      'Build core computing knowledge for practical engineering.',
      ['Data Representation', 'Complexity Analysis'],
    ],
    [
      'Cybersecurity',
      'cybersecurity',
      'Protect systems through threat modeling and secure engineering practices.',
      ['Web Security Basics', 'Authentication and Authorization'],
    ],
    [
      'Programming Languages',
      'programming-languages',
      'Explore language design, runtimes and programming paradigms.',
      ['Type Systems', 'Compilation'],
    ],
    [
      'Git and GitHub',
      'git-github',
      'Track changes, collaborate through branches and review code.',
      ['Git Fundamentals', 'Branching and Merging'],
    ],
  ].map(([name, slug, description, ts]) => ({
    name,
    slug,
    description,
    topics: ts.map((t) => [
      t,
      `${t} is a core concept in ${name}. Learn the vocabulary, common use cases, tradeoffs, and a small worked example before applying it in a project.`,
      'Beginner',
      35,
    ]),
  })),
];
await connectDatabase();
for (let i = 0; i < library.length; i++) {
  const c = library[i];
  const category = await Category.findOneAndUpdate(
    { slug: c.slug },
    { ...c, order: i },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  for (const [title, article, difficulty, estimatedMinutes] of c.topics) {
    await Topic.findOneAndUpdate(
      { category: category._id, title },
      {
        category: category._id,
        title,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: article,
        article: buildArticle(c.name, title, article),
        difficulty,
        estimatedMinutes,
        isBuiltIn: true,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }
}
console.info(`Seeded ${library.length} categories.`);
await mongoose.disconnect();
