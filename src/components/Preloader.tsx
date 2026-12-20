
// "use client";

// import { useEffect, useState } from "react";
// import Image from "next/image";

// export default function Preloader() {
//   const [visible, setVisible] = useState(true);
//   const [leaving, setLeaving] = useState(false);

//   useEffect(() => {
//     const exitTimer = setTimeout(() => {
//       setLeaving(true);
//     }, 2300);

//     const removeTimer = setTimeout(() => {
//       setVisible(false);
//     }, 2900);

//     return () => {
//       clearTimeout(exitTimer);
//       clearTimeout(removeTimer);
//     };
//   }, []);

//   if (!visible) return null;

//   return (
//     <div
//       className={`fixed inset-0 z-[99999] flex min-h-screen items-center justify-center overflow-hidden bg-[#050510] transition-all duration-700 ${
//         leaving
//           ? "pointer-events-none opacity-0"
//           : "opacity-100"
//       }`}
//     >
//       {/* Background Effects */}
//       <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/[0.08] blur-[120px]" />

//       <div className="absolute left-[15%] top-[20%] h-2 w-2 animate-pulse rounded-full bg-purple-400 shadow-[0_0_20px_#a855f7]" />

//       <div className="absolute right-[18%] top-[35%] h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400 shadow-[0_0_20px_#3b82f6]" />

//       <div className="absolute bottom-[20%] left-[25%] h-1.5 w-1.5 animate-pulse rounded-full bg-purple-300" />

//       {/* Main Content */}
//       <div className="relative z-10 flex w-full max-w-md flex-col items-center px-6">

//         {/* Profile Image */}
//         <div className="relative mb-9 flex h-40 w-40 items-center justify-center">

//           {/* Outer Ring */}
//           <div className="absolute inset-0 animate-[spin_8s_linear_infinite] rounded-full border border-purple-400/30 border-t-purple-400 border-r-blue-400" />

//           {/* Inner Ring */}
//           <div className="absolute inset-3 animate-[spin_12s_linear_infinite_reverse] rounded-full border border-blue-400/20 border-b-blue-400" />

//           {/* Glow */}
//           <div className="absolute inset-5 rounded-full bg-purple-500/20 blur-2xl" />

//           {/* Profile */}
//           <div className="relative h-28 w-28 overflow-hidden rounded-full border-2 border-white/20 shadow-[0_0_35px_rgba(139,92,246,0.35)]">
//             <Image
//               src="/images/profile.png"
//               alt="Abbasuddin - Web Developer"
//               fill
//               priority
//               sizes="112px"
//               className="object-cover"
//             />
//           </div>

//           {/* Orbit Dot */}
//           <div className="absolute right-3 top-5 h-3 w-3 rounded-full border-2 border-[#050510] bg-blue-400 shadow-[0_0_15px_#3b82f6]" />
//         </div>

//         {/* Developer Name */}
//         <h1 className="text-center text-3xl font-bold tracking-[0.22em] text-white sm:text-4xl">
//           ABBASUDDIN
//         </h1>

//         <p className="mt-3 text-xs font-medium tracking-[0.45em] text-purple-300">
//           WEB DEVELOPER
//         </p>

//         {/* Divider */}
//         <div className="my-8 flex items-center gap-3">
//           <div className="h-px w-10 bg-gradient-to-r from-transparent to-purple-400" />
//           <div className="h-1.5 w-1.5 rotate-45 bg-purple-400" />
//           <div className="h-px w-10 bg-gradient-to-l from-transparent to-blue-400" />
//         </div>

//         {/* Loading Text */}
//         <p className="text-[10px] font-medium tracking-[0.35em] text-gray-400">
//           CREATING DIGITAL EXPERIENCE
//         </p>

//         {/* Progress Bar */}
//         <div className="mt-6 h-[3px] w-56 overflow-hidden rounded-full bg-white/10">
//           <div className="h-full w-full origin-left animate-[progress_2.3s_ease-in-out_forwards] rounded-full bg-gradient-to-r from-purple-500 via-violet-400 to-blue-500" />
//         </div>

//         {/* Footer */}
//         <div className="mt-5 flex w-56 items-center justify-between">
//           <span className="text-[9px] tracking-[0.2em] text-gray-500">
//             PORTFOLIO EXPERIENCE
//           </span>

//           <span className="text-[10px] font-semibold tracking-widest text-purple-300">
//             WELCOME
//           </span>
//         </div>
//       </div>

//       <style jsx>{`
//         @keyframes progress {
//           0% {
//             transform: scaleX(0);
//           }
//           100% {
//             transform: scaleX(1);
//           }
//         }
//       `}</style>
//     </div>
//   );
// }
