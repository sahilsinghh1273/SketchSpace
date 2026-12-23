import React, { useEffect, useRef } from 'react';

// INTERSECTION OBSERVER HOOK
const useScrollAnimation = (rootMargin = '0px', threshold = 0.2) => {
    const elementsRef = useRef([]);
    useEffect(() => {
        const currentElements = elementsRef.current;
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const target = entry.target;
                    target.classList.remove('slide-up', 'slide-left', 'slide-right', 'fade-in');
                    obs.unobserve(target);
                }
            });
        }, { root: null, rootMargin, threshold });
        currentElements.forEach(el => {
            if (el) observer.observe(el);
        });
        return () => {
            if (currentElements) {
                currentElements.forEach(el => {
                    if (el) observer.unobserve(el);
                });
            }
        };
    }, [rootMargin, threshold]);
    return (el) => {
        if (el && !elementsRef.current.includes(el)) {
            elementsRef.current.push(el);
        }
    };
};

// MAIN REACT COMPONENT
const LandingPage = () => {
    const refForAnimation = useScrollAnimation();
    const heroRefs = {
        tagline: useRef(null), title: useRef(null), subtitle: useRef(null),
        ctaGroup: useRef(null), board: useRef(null),
    };

    useEffect(() => {
        const delays = { tagline: 100, title: 200, subtitle: 300, ctaGroup: 400, board: 600 };
        const animate = (ref, className, delay) => {
            if (ref.current) {
                setTimeout(() => {
                    ref.current.classList.remove(className);
                }, delay);
            }
        };
        animate(heroRefs.tagline, 'fade-in', delays.tagline);
        animate(heroRefs.title, 'fade-in', delays.title);
        animate(heroRefs.subtitle, 'fade-in', delays.subtitle);
        animate(heroRefs.ctaGroup, 'fade-in', delays.ctaGroup);
        if (heroRefs.board.current) {
             setTimeout(() => {
                heroRefs.board.current.classList.remove('fade-in', 'slide-up');
                heroRefs.board.current.style.removeProperty('transition-delay');
            }, delays.board);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const IconProps = { className: "w-6 h-6 text-white", fill:"none", stroke:"currentColor", strokeWidth:"2", strokeLinecap:"round", strokeLinejoin:"round" };
    const LayoutDashboard = () => (<svg {...IconProps}><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="12" y1="3" x2="12" y2="21"/></svg>);
    const Users = () => (<svg {...IconProps}><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/><path d="M19 21v-2a4 4 0 0 0-3-3.75"/><path d="M22 8v2"/></svg>);
    const ImageIcon = () => (<svg {...IconProps}><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>);
    const LockIcon = () => (<svg {...IconProps}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>);
    const FolderIcon = () => (<svg {...IconProps}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>);
    const Zap = () => (<svg {...IconProps}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>);

    const features = [
        { Icon: LayoutDashboard, title: "Infinite Canvas", desc: "A limitless space for drawing, diagramming, and visualizing ideas using powerful shape manipulation and drawing tools." },
        { Icon: Users, title: "Instant Co-creation", desc: "Watch ideas unfold with zero latency. Every stroke, shape manipulation, and cursor movement is synchronized instantly via WebSockets." },
        { Icon: ImageIcon, title: "Media & Export", desc: "Seamlessly upload images to the canvas and easily export your collaborative whiteboard as a high-quality PNG." },
        { Icon: LockIcon, title: "Secure Authentication", desc: "Enterprise-grade security using JWT tokens and Redis caching to keep your account and sensitive data safe." },
        { Icon: FolderIcon, title: "Board Management", desc: "Create, save, and manage multiple boards from your personalized dashboard, and easily invite collaborators." },
        { Icon: Zap, title: "Gemini AI Generation", desc: "Use the power of Google Gemini AI to instantly generate diagrams and shapes directly onto your canvas from text prompts." },
    ];

    return (
        <div className="bg-primary text-highlight max-w-full overflow-x-hidden font-sans">
            <header className="sticky top-0 z-50 bg-primary/95 backdrop-blur-md border-b border-accent-dark/50">
                <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="text-2xl font-bold tracking-tight text-accent">
                        <span className="text-highlight">Sketch</span>Space
                    </div>
                    <div className="hidden md:flex space-x-6 text-sm font-medium text-subtle">
                        <a href="#features" className="hover:text-accent transition">Features</a>
                        <a href="#contact" className="hover:text-accent transition">Contact</a>
                    </div>
                    <a href="/login" className="bg-accent-dark hover:bg-accent text-white font-semibold py-2 px-4 rounded-lg transition shadow-md shadow-accent-dark/30">
                        Login
                    </a>
                </nav>
            </header>

            <main>
                <section className="relative pt-16 pb-24 md:pt-32 md:pb-40 overflow-hidden">
                    <div className="absolute inset-0 z-0 opacity-10 bg-[radial-gradient(#2c2a4b_1px,transparent_1px)] [background-size:16px_16px]"></div>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                        <p ref={heroRefs.tagline} className="fade-in inline-block text-sm font-medium text-accent bg-accent-dark/30 rounded-full px-3 py-1 mb-4 shadow-lg shadow-accent-dark/50">
                            Collaborate, Create, Sync
                        </p>
                        <h1 ref={heroRefs.title} className="fade-in text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6">
                            The Real-Time <br className="hidden sm:inline" />
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-accent to-purple-500">Collaborative Whiteboard</span> for Teams.
                        </h1>
                        <p ref={heroRefs.subtitle} className="fade-in max-w-3xl mx-auto text-lg sm:text-xl text-subtle mb-10">
                            SketchSpace is the infinite digital canvas for modern teams, enabling real-time drawing, planning, and brainstorming from anywhere.
                        </p>
                        <div ref={heroRefs.ctaGroup} className="fade-in flex justify-center space-x-4 mb-20">
                            <a href="/signup" className="btn-pulse relative inline-flex items-center justify-center px-8 py-3 text-lg font-bold text-white bg-accent-dark rounded-xl hover:bg-accent transition duration-300 shadow-2xl shadow-accent-dark/50 overflow-hidden">
                                Start Whiteboarding Now
                            </a>
                        </div>
                        <div ref={heroRefs.board} className="fade-in slide-up" style={{ transitionDelay: '500ms' }}>
                            <div className="relative rounded-2xl border border-accent/50 shadow-2xl shadow-accent/70 p-1 md:p-2 bg-secondary/80 backdrop-blur-sm">
                                <img src="./sketchspace-interface.png" alt="SketchSpace whiteboard preview" className="rounded-xl w-full h-auto object-cover border border-accent/50"/>
                                <div className="absolute inset-0 rounded-xl ring-4 ring-accent/50 pointer-events-none animate-ping-slow opacity-50"></div>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="features" className="py-24 md:py-32 bg-secondary">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 ref={refForAnimation} className="slide-up text-4xl font-extrabold text-highlight mb-4">The Tools You Need to Visualize Everything</h2>
                            <p ref={refForAnimation} className="slide-up text-xl text-subtle max-w-3xl mx-auto" style={{ transitionDelay: '200ms' }}>
                                Stop using outdated apps. SketchSpace provides powerful, modern tools built for team synergy.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                            {features.map(({ Icon, title, desc }, index) => (
                                <div key={index} ref={refForAnimation} className="slide-up p-8 bg-primary/70 rounded-2xl border border-accent/50 shadow-xl shadow-accent-dark/20 hover:bg-secondary transition duration-300 group" style={{ transitionDelay: `${100 * (index + 1)}ms` }}>
                                    <div className="mb-4 flex items-center justify-center w-12 h-12 rounded-full bg-accent-dark group-hover:bg-accent transition">
                                        <Icon />
                                    </div>
                                    <h3 className="text-2xl font-bold text-highlight mb-3">{title}</h3>
                                    <p className="text-subtle">{desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <footer id="contact" className="bg-primary border-t border-accent-dark/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="flex flex-col md:flex-row justify-between items-center text-center md:text-left">
                        <div className="mb-4 md:mb-0">
                            <p className="text-lg font-bold tracking-tight text-accent">
                                <span className="text-highlight">Sketch</span>Space
                            </p>
                            <p className="text-sm text-subtle/70 mt-1">© 2025 SketchSpace Inc. All rights reserved.</p>
                        </div>
                        <div className="space-x-6 text-subtle text-sm">
                            <a href="/terms" className="hover:text-accent transition">Terms of Service</a>
                            <a href="/privacy" className="hover:text-accent transition">Privacy Policy</a>
                            <a href="/support" className="hover:text-accent transition">Support</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;