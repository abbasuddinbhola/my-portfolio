type Locale = "en" | "bn" | "ar";

type ProjectChallenge = {
  problem: string;
  solution: string;
};

type ProjectTranslation = {
  title: string;
  description: string;
  overview: string;
  features: string[];
  challenges: ProjectChallenge[];
};

type Project = {
  slug: string;
  category: string;
  translations: Record<Locale, ProjectTranslation>;
  technologies: string[];
  images: string[];
  github: string;
  live: string;
};

export const projects: Project[] = [
  {
    slug: "e-commerce",
    category: "Next.js",

    translations: {
      en: {
        title: "E-Commerce Website",
        description:
          "A modern e-commerce website with a clean design and user-friendly experience.",
        overview:
          "This project is an e-commerce web application designed to provide a smooth online shopping experience.",
        features: [
          "Responsive User Interface",
          "Product Listing",
          "Product Details",
          "Shopping Cart",
          "User Authentication",
        ],
        challenges: [
          {
            problem: "Shopping Cart Management",
            solution:
              "Used Zustand to manage cart items, quantities and cart state.",
          },
          {
            problem: "Database Integration",
            solution:
              "Integrated Supabase to store and retrieve product information.",
          },
          {
            problem: "Product Image Management",
            solution:
              "Used Cloudinary to upload and manage product images.",
          },
          {
            problem: "Online Payment Integration",
            solution:
              "Integrated SSLCommerz sandbox payment gateway to test online payment functionality.",
          },
        ],
      },

      bn: {
        title: "ই-কমার্স ওয়েবসাইট",
        description:
          "পরিচ্ছন্ন ডিজাইন এবং ব্যবহারবান্ধব অভিজ্ঞতাসহ একটি আধুনিক ই-কমার্স ওয়েবসাইট।",
        overview:
          "এই প্রজেক্টটি একটি ই-কমার্স ওয়েব অ্যাপ্লিকেশন, যা ব্যবহারকারীদের সহজ ও স্বাচ্ছন্দ্যময় অনলাইন শপিং অভিজ্ঞতা দেওয়ার জন্য তৈরি করা হয়েছে।",
        features: [
          "রেসপন্সিভ ইউজার ইন্টারফেস",
          "প্রোডাক্ট তালিকা",
          "প্রোডাক্টের বিস্তারিত তথ্য",
          "শপিং কার্ট",
          "ইউজার অথেন্টিকেশন",
        ],
        challenges: [
          {
            problem: "শপিং কার্ট পরিচালনা",
            solution:
              "কার্টের পণ্য, পরিমাণ এবং কার্টের State পরিচালনার জন্য Zustand ব্যবহার করেছি।",
          },
          {
            problem: "ডেটাবেস সংযুক্তকরণ",
            solution:
              "প্রোডাক্টের তথ্য সংরক্ষণ ও সংগ্রহ করার জন্য Supabase সংযুক্ত করেছি।",
          },
          {
            problem: "প্রোডাক্ট ইমেজ পরিচালনা",
            solution:
              "প্রোডাক্টের ছবি আপলোড ও পরিচালনার জন্য Cloudinary ব্যবহার করেছি।",
          },
          {
            problem: "অনলাইন পেমেন্ট সংযুক্তকরণ",
            solution:
              "অনলাইন পেমেন্টের কার্যকারিতা পরীক্ষা করার জন্য SSLCommerz Sandbox Payment Gateway সংযুক্ত করেছি।",
          },
        ],
      },

      ar: {
        title: "متجر إلكتروني",
        description:
          "موقع تجارة إلكترونية حديث يتميز بتصميم أنيق وتجربة سهلة الاستخدام.",
        overview:
          "هذا المشروع عبارة عن تطبيق للتجارة الإلكترونية، تم تطويره لتوفير تجربة تسوق سلسة ومريحة عبر الإنترنت.",
        features: [
          "واجهة مستخدم متجاوبة",
          "عرض المنتجات",
          "تفاصيل المنتجات",
          "سلة التسوق",
          "مصادقة المستخدم",
        ],
        challenges: [
          {
            problem: "إدارة سلة التسوق",
            solution:
              "استخدمت Zustand لإدارة عناصر سلة التسوق والكميات وحالة السلة.",
          },
          {
            problem: "ربط قاعدة البيانات",
            solution:
              "قمت بدمج Supabase لتخزين معلومات المنتجات واسترجاعها.",
          },
          {
            problem: "إدارة صور المنتجات",
            solution:
              "استخدمت Cloudinary لرفع صور المنتجات وإدارتها.",
          },
          {
            problem: "دمج الدفع الإلكتروني",
            solution:
              "قمت بدمج بوابة الدفع SSLCommerz Sandbox لاختبار وظائف الدفع الإلكتروني.",
          },
        ],
      },
    },

    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Supabase",
    ],

    images: [
      "/projects/e-commerce/home.png",
      "/projects/e-commerce/products.png",
      "/projects/e-commerce/details.png",
    ],

    github:
      "https://github.com/abbasuddinbhola/React-New-E-Comers-Project",
    live: "https://react-new-e-comers-project.vercel.app/",
  },

  {
    slug: "task-manager",
    category: "React",

    translations: {
      en: {
        title: "Task Management App",
        description:
          "A simple task management application to organize daily activities.",
        overview:
          "This application helps users organize their daily tasks through a simple and interactive interface.",
        features: [
          "Add New Tasks",
          "Edit Tasks",
          "Delete Tasks",
          "Task Status Management",
          "Responsive Design",
        ],
        challenges: [
          {
            problem: "Task Management",
            solution:
              "Organized task information using React state and reusable components.",
          },
          {
            problem: "Updating Task Status",
            solution:
              "Created functions to update task status and manage task operations.",
          },
          {
            problem: "Responsive Layout",
            solution:
              "Used Tailwind CSS responsive utilities to support different screen sizes.",
          },
        ],
      },

      bn: {
        title: "টাস্ক ম্যানেজমেন্ট অ্যাপ",
        description:
          "দৈনন্দিন কাজগুলো সুন্দরভাবে সাজিয়ে রাখার জন্য একটি সহজ টাস্ক ম্যানেজমেন্ট অ্যাপ্লিকেশন।",
        overview:
          "এই অ্যাপ্লিকেশনটি একটি সহজ ও ইন্টারঅ্যাকটিভ ইন্টারফেসের মাধ্যমে ব্যবহারকারীদের দৈনন্দিন কাজগুলো সাজিয়ে রাখতে সাহায্য করে।",
        features: [
          "নতুন Task যোগ করা",
          "Task সম্পাদনা করা",
          "Task মুছে ফেলা",
          "Task-এর Status পরিচালনা",
          "রেসপন্সিভ ডিজাইন",
        ],
        challenges: [
          {
            problem: "Task পরিচালনা",
            solution:
              "React State এবং Reusable Components ব্যবহার করে Task-এর তথ্য সুন্দরভাবে পরিচালনা করেছি।",
          },
          {
            problem: "Task-এর Status পরিবর্তন",
            solution:
              "Task-এর Status পরিবর্তন এবং বিভিন্ন Task Operation পরিচালনার জন্য Function তৈরি করেছি।",
          },
          {
            problem: "রেসপন্সিভ Layout",
            solution:
              "বিভিন্ন Screen Size-এ সাপোর্ট দেওয়ার জন্য Tailwind CSS Responsive Utilities ব্যবহার করেছি।",
          },
        ],
      },

      ar: {
        title: "تطبيق إدارة المهام",
        description:
          "تطبيق بسيط لإدارة المهام وتنظيم الأنشطة اليومية بسهولة.",
        overview:
          "يساعد هذا التطبيق المستخدمين على تنظيم مهامهم اليومية من خلال واجهة بسيطة وتفاعلية.",
        features: [
          "إضافة مهام جديدة",
          "تعديل المهام",
          "حذف المهام",
          "إدارة حالة المهام",
          "تصميم متجاوب",
        ],
        challenges: [
          {
            problem: "إدارة المهام",
            solution:
              "نظمت بيانات المهام باستخدام React State والمكونات القابلة لإعادة الاستخدام.",
          },
          {
            problem: "تحديث حالة المهام",
            solution:
              "أنشأت وظائف لتحديث حالة المهام وإدارة عملياتها.",
          },
          {
            problem: "التصميم المتجاوب",
            solution:
              "استخدمت أدوات التصميم المتجاوب في Tailwind CSS لدعم أحجام الشاشات المختلفة.",
          },
        ],
      },
    },

    technologies: [
      "React",
      "TypeScript",
      "Tailwind CSS",
    ],

    images: [
      "/projects/task-manager/home.png",
      "/projects/task-manager/tasks.png",
      "/projects/task-manager/dashboard.png",
    ],

    github: "",
    live: "",
  },

  {
    slug: "portfolio",
    category: "Next.js",

    translations: {
      en: {
        title: "Personal Portfolio",
        description:
          "A professional portfolio website to showcase my skills and projects.",
        overview:
          "This portfolio website presents my technical skills, projects, and professional journey.",
        features: [
          "Responsive Design",
          "Project Showcase",
          "Skills Section",
          "Contact Section",
          "Smooth Animations",
        ],
        challenges: [
          {
            problem: "Responsive Layout",
            solution:
              "Used Tailwind CSS breakpoints to create a responsive layout for different devices.",
          },
          {
            problem: "Dynamic Project Details",
            solution:
              "Used Next.js dynamic routes to display individual project information.",
          },
          {
            problem: "Reusable Project Data",
            solution:
              "Separated project information into a dedicated data file for easier management.",
          },
        ],
      },

      bn: {
        title: "ব্যক্তিগত পোর্টফোলিও",
        description:
          "আমার দক্ষতা ও প্রজেক্টগুলো তুলে ধরার জন্য তৈরি একটি পেশাদার পোর্টফোলিও ওয়েবসাইট।",
        overview:
          "এই পোর্টফোলিও ওয়েবসাইটে আমার প্রযুক্তিগত দক্ষতা, প্রজেক্ট এবং পেশাগত উন্নয়নের যাত্রা তুলে ধরা হয়েছে।",
        features: [
          "রেসপন্সিভ ডিজাইন",
          "প্রজেক্ট প্রদর্শন",
          "দক্ষতা বিভাগ",
          "যোগাযোগ বিভাগ",
          "স্মুথ অ্যানিমেশন",
        ],
        challenges: [
          {
            problem: "রেসপন্সিভ Layout",
            solution:
              "বিভিন্ন ডিভাইসের জন্য রেসপন্সিভ Layout তৈরি করতে Tailwind CSS Breakpoints ব্যবহার করেছি।",
          },
          {
            problem: "ডাইনামিক Project Details",
            solution:
              "প্রতিটি প্রজেক্টের আলাদা তথ্য দেখানোর জন্য Next.js Dynamic Routes ব্যবহার করেছি।",
          },
          {
            problem: "Reusable Project Data",
            solution:
              "সহজে পরিচালনা করার জন্য প্রজেক্টের তথ্য একটি আলাদা Data File-এ রেখেছি।",
          },
        ],
      },

      ar: {
        title: "معرض أعمال شخصي",
        description:
          "موقع احترافي لعرض مهاراتي ومشاريعي وأعمالي في مجال تطوير الويب.",
        overview:
          "يعرض هذا الموقع مهاراتي التقنية ومشاريعي ورحلتي المهنية في مجال تطوير الويب.",
        features: [
          "تصميم متجاوب",
          "عرض المشاريع",
          "قسم المهارات",
          "قسم التواصل",
          "حركات وانتقالات سلسة",
        ],
        challenges: [
          {
            problem: "التصميم المتجاوب",
            solution:
              "استخدمت نقاط التوقف في Tailwind CSS لإنشاء تصميم متجاوب لمختلف الأجهزة.",
          },
          {
            problem: "تفاصيل المشاريع الديناميكية",
            solution:
              "استخدمت المسارات الديناميكية في Next.js لعرض معلومات كل مشروع بشكل منفصل.",
          },
          {
            problem: "إعادة استخدام بيانات المشاريع",
            solution:
              "فصلت معلومات المشاريع في ملف بيانات مستقل لتسهيل إدارتها.",
          },
        ],
      },
    },

    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Framer Motion",
    ],

    images: [
      "/projects/portfolio/home.png",
      "/projects/portfolio/projects.png",
      "/projects/portfolio/contact.png",
    ],

    github: "",
    live: "",
  },
];