import { motion, useScroll, useTransform } from "framer-motion";
import { useState, useRef, useEffect, useMemo } from "react";
import Navbar from "./Navbar";

const MainContent = () => {
  const [hoveredSide, setHoveredSide] = useState(null);
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Scroll transforms
  // Animate image until About starts (~0.3), then hold position/scale strictly afterwards
  const imageX = useTransform(
    scrollYProgress,
    [0, 0.3, 1],
    ["-42%", "22%", "22%"]
  );
  const imageScale = useTransform(scrollYProgress, [0, 0.3, 1], [1, 0.8, 0.8]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const aboutOpacity = useTransform(scrollYProgress, [0.3, 0.7], [0, 1]);
  const aboutX = useTransform(scrollYProgress, [0.3, 0.7], [-60, 0]);
  const cursorCss = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 24 24'><rect x='3' y='8' width='18' height='11' rx='2' ry='2' fill='%23000000'/><path d='M3 8h18l-2-4H5l-2 4z' fill='%23333333'/><path d='M6 6l2 2M10 6l2 2M14 6l2 2M18 6l1 2' stroke='%23ffffff' stroke-width='1.5' stroke-linecap='round'/></svg>") 12 12, auto`;

  const CHANNELS = ["Editing", "Motion", "Color", "Design", "Audio"];

  // SKILLS and CONTACT refs
  const skillsCanvasRef = useRef(null);
  const skillsSectionRef = useRef(null);
  const contactSectionRef = useRef(null);
  // Skills interactive state
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [timelineClips, setTimelineClips] = useState([]);
  const clipRefs = useRef({});
  const [ripple, setRipple] = useState(null);
  const [drag, setDrag] = useState(null); // { uid, channel, startX, offsetX }
  const playheadRef = useRef(null);
  const timelineRef = useRef(null);
  const [playhead, setPlayhead] = useState(0); // 0..1
  const [resizing, setResizing] = useState(null); // { uid, startX, startWidthPct }
  // Contact form state
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  // click sound using WebAudio
  const clickSound = useRef(null);
  useEffect(() => {
    const ctx = new (window.AudioContext ||
      window.webkitAudioContext ||
      function () {})();
    if (ctx && ctx.createOscillator) {
      clickSound.current = () => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "square";
        o.frequency.value = 880;
        g.gain.value = 0.05;
        o.connect(g);
        g.connect(ctx.destination);
        o.start();
        setTimeout(() => {
          try {
            o.stop();
          } catch {}
        }, 60);
      };
    } else {
      clickSound.current = () => {};
    }
  }, []);

  const SKILLS = [
    {
      id: "premiere",
      name: "Premiere Pro",
      icon: "🎥",
      years: 5,
      projects: 120,
      expertise: "Expert",
      tools: ["Premiere Pro", "Media Encoder"],
      rating: 95,
      color: "#06b6d4",
      channel: "Editing",
    },
    {
      id: "afterfx",
      name: "After Effects",
      icon: "🟣",
      years: 4,
      projects: 80,
      expertise: "Advanced",
      tools: ["After Effects", "Duik", "Saber"],
      rating: 88,
      color: "#a855f7",
      channel: "Motion",
    },
    {
      id: "resolve",
      name: "DaVinci Resolve",
      icon: "🎛️",
      years: 3,
      projects: 65,
      expertise: "Intermediate",
      tools: ["Resolve Studio", "Color", "Fairlight"],
      rating: 78,
      color: "#22c55e",
      channel: "Color",
    },
    {
      id: "photoshop",
      name: "Photoshop",
      icon: "🖌️",
      years: 6,
      projects: 150,
      expertise: "Advanced",
      tools: ["Photoshop", "Camera RAW"],
      rating: 82,
      color: "#3b82f6",
      channel: "Design",
    },
    {
      id: "grading",
      name: "Color Grading",
      icon: "🎚️",
      years: 4,
      projects: 70,
      expertise: "Advanced",
      tools: ["Resolve", "LUTs", "Scopes"],
      rating: 84,
      color: "#f59e0b",
      channel: "Color",
    },
    {
      id: "audio",
      name: "Audio Mixing",
      icon: "🔊",
      years: 3,
      projects: 40,
      expertise: "Intermediate",
      tools: ["Fairlight", "Audition"],
      rating: 72,
      color: "#ef4444",
      channel: "Audio",
    },
  ];

  // Lazy init Three.js scene for Skills
  useEffect(() => {
    let renderer, scene, camera, mesh, frameId;
    let disposed = false;
    const mount = skillsCanvasRef.current;
    if (!mount) return;
    (async () => {
      try {
        const THREE = await import("three");
        const {
          WebGLRenderer,
          Scene,
          PerspectiveCamera,
          TorusKnotGeometry,
          MeshStandardMaterial,
          Mesh,
          AmbientLight,
          DirectionalLight,
          Color,
          sRGBEncoding,
        } = THREE;

        const width = mount.clientWidth || 600;
        const height = mount.clientHeight || 400;
        renderer = new WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.outputEncoding = sRGBEncoding;
        mount.appendChild(renderer.domElement);

        scene = new Scene();
        scene.background = null;
        camera = new PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(0, 0, 6);

        const geo = new TorusKnotGeometry(1.2, 0.45, 220, 32);
        const mat = new MeshStandardMaterial({
          color: new Color("#111827"),
          metalness: 0.6,
          roughness: 0.25,
        });
        mesh = new Mesh(geo, mat);
        scene.add(mesh);

        const amb = new AmbientLight(0xffffff, 0.6);
        const dir = new DirectionalLight(0xffffff, 1.0);
        dir.position.set(3, 5, 4);
        scene.add(amb, dir);

        const handleResize = () => {
          if (!mount || !renderer) return;
          const w = mount.clientWidth;
          const h = mount.clientHeight;
          renderer.setSize(w, h);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        window.addEventListener("resize", handleResize);

        const renderLoop = () => {
          if (disposed) return;
          mesh.rotation.x += 0.004;
          mesh.rotation.y += 0.006;
          renderer.render(scene, camera);
          frameId = requestAnimationFrame(renderLoop);
        };
        renderLoop();

        return () => {};
      } catch (e) {
        // three not installed yet or WebGL not available – fail silently
      }
    })();

    return () => {
      disposed = true;
      if (frameId) cancelAnimationFrame(frameId);
      if (renderer && renderer.dispose) {
        renderer.dispose();
      }
      if (skillsCanvasRef.current && skillsCanvasRef.current.firstChild) {
        try {
          skillsCanvasRef.current.removeChild(
            skillsCanvasRef.current.firstChild
          );
        } catch {}
      }
    };
  }, []);

  const handleSkillClick = (skill, e) => {
    setSelectedSkill(skill);
    const uid = `${skill.id}-${Date.now()}`;
    const widthPct = `${Math.max(20, Math.min(100, skill.rating))}%`;
    setTimelineClips((prev) => [...prev, { ...skill, uid, widthPct }]);
    clickSound.current && clickSound.current();
    // ripple feedback
    if (e) {
      const rect = e.currentTarget.getBoundingClientRect();
      setRipple({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        t: Date.now(),
      });
      setTimeout(() => setRipple(null), 500);
    }
  };

  // simple auto playhead loop and draggable scrubber
  useEffect(() => {
    let raf;
    const loop = (t0) => {
      const step = () => {
        setPlayhead((p) => (p + 0.0025) % 1);
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    loop();
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const onScrubDown = (e) => {
    const el = playheadRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const move = (ev) => {
      setPlayhead(
        Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width))
      );
    };
    move(e);
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  // DnD reordering within channel rows and cross-channel move
  const onClipPointerDown = (uid, channel) => (e) => {
    const el = clipRefs.current[uid];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setDrag({
      uid,
      channel,
      startX: e.clientX,
      offsetX: e.clientX - rect.left,
    });
    const move = (ev) => {
      const dx = ev.clientX - (drag?.startX ?? e.clientX);
      el.style.transition = "none";
      // vertical preview while dragging
      const timelineRect = timelineRef.current?.getBoundingClientRect();
      let dy = 0;
      if (timelineRect) {
        dy = Math.min(
          Math.max(ev.clientY - (timelineRect.top + 16), 0),
          timelineRect.height - 40
        );
        dy = Math.round(dy / 36) * 36;
      }
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    const up = (ev) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      // compute new index by comparing center X with others in same channel
      // determine target channel by Y position
      let targetChannel = channel;
      const channels = CHANNELS;
      const timelineRect = timelineRef.current?.getBoundingClientRect();
      if (timelineRect) {
        const lane = Math.min(
          channels.length - 1,
          Math.max(0, Math.round((ev.clientY - (timelineRect.top + 16)) / 36))
        );
        targetChannel = channels[lane];
      }

      const siblings = timelineClips.filter((c) => c.channel === targetChannel);
      const idxs = siblings.map((c) => ({
        uid: c.uid,
        rect: clipRefs.current[c.uid]?.getBoundingClientRect(),
      }));
      const center = ev.clientX;
      let newIndex = 0;
      idxs.forEach((it, i) => {
        if (it.rect && center > it.rect.left + it.rect.width / 2) newIndex = i;
      });
      const oldIndexInTarget = siblings.findIndex((c) => c.uid === uid);
      const newSiblings = [...siblings];
      // remove moved from its previous channel list
      const movedClip = timelineClips.find((c) => c.uid === uid);
      if (!movedClip) return;
      if (oldIndexInTarget >= 0) newSiblings.splice(oldIndexInTarget, 1);
      const moved = { ...movedClip, channel: targetChannel };
      newSiblings.splice(newIndex, 0, moved);
      const rebuilt = [];
      channels.forEach((ch) => {
        if (ch === targetChannel) rebuilt.push(...newSiblings);
        else
          rebuilt.push(
            ...timelineClips.filter((c) => c.channel === ch && c.uid !== uid)
          );
      });
      setTimelineClips(rebuilt);
      clickSound.current && clickSound.current();
      // reset transform
      requestAnimationFrame(() => {
        if (el) {
          el.style.transition = "transform .25s";
          el.style.transform = "";
        }
      });
      setDrag(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  // sequential layout per channel (left offsets in %)
  const leftPercents = useMemo(() => {
    const m = {};
    CHANNELS.forEach((ch) => {
      let acc = 0;
      timelineClips
        .filter((c) => c.channel === ch)
        .forEach((c) => {
          m[c.uid] = acc;
          const w = parseFloat(c.widthPct);
          acc += isNaN(w) ? 0 : w;
        });
    });
    return m;
  }, [timelineClips]);

  // resize handlers
  const onResizeRightDown = (uid) => (e) => {
    e.stopPropagation();
    const clip = timelineClips.find((c) => c.uid === uid);
    if (!clip) return;
    setResizing({
      uid,
      startX: e.clientX,
      startWidthPct: parseFloat(clip.widthPct) || 0,
    });
    const move = (ev) => {
      const container = timelineRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const deltaPx = ev.clientX - (resizing?.startX ?? e.clientX);
      const deltaPct = (deltaPx / rect.width) * 100;
      const channelClips = timelineClips.filter(
        (c) => c.channel === clip.channel && c.uid !== uid
      );
      const used = channelClips.reduce(
        (s, c) => s + (parseFloat(c.widthPct) || 0),
        0
      );
      const maxAvailable = Math.max(0, 100 - used);
      const nextWidth = Math.min(
        maxAvailable,
        Math.max(
          5,
          (resizing?.startWidthPct ?? parseFloat(clip.widthPct)) + deltaPct
        )
      );
      setTimelineClips((prev) =>
        prev.map((c) =>
          c.uid === uid ? { ...c, widthPct: `${nextWidth}%` } : c
        )
      );
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setResizing(null);
      clickSound.current && clickSound.current();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  // persistence
  useEffect(() => {
    try {
      const raw = localStorage.getItem("timelineClips");
      if (raw) setTimelineClips(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("timelineClips", JSON.stringify(timelineClips));
    } catch {}
  }, [timelineClips]);

  // GSAP entrance animations for Skills metrics and Contact form
  useEffect(() => {
    (async () => {
      try {
        const gsap = (await import("gsap")).default;
        const { ScrollTrigger } = await import("gsap/ScrollTrigger");
        gsap.registerPlugin(ScrollTrigger);

        // Timeline clip width animation on mount
        const animateClip = (uid, widthPct) => {
          const el = clipRefs.current[uid];
          if (!el) return;
          gsap.fromTo(
            el,
            { width: "0%" },
            { width: widthPct, duration: 0.9, ease: "power3.out" }
          );
        };

        const { MutationObserver } = window;
        if (MutationObserver) {
          const container = document.querySelector("#timeline-clips");
          if (container) {
            const mo = new MutationObserver((muts) => {
              muts.forEach((m) => {
                if (m.addedNodes) {
                  m.addedNodes.forEach((n) => {
                    const uid = n?.getAttribute?.("data-uid");
                    const pct = n?.getAttribute?.("data-width");
                    if (uid && pct) animateClip(uid, pct);
                  });
                }
              });
            });
            mo.observe(container, { childList: true });
          }
        }

        if (contactSectionRef.current) {
          gsap.from(".contact-field", {
            y: 16,
            opacity: 0,
            stagger: 0.08,
            duration: 0.5,
            ease: "power2.out",
            scrollTrigger: {
              trigger: contactSectionRef.current,
              start: "top 85%",
            },
          });
        }
      } catch (e) {}
    })();
  }, []);

  return (
    <div
      ref={containerRef}
      className="bg-white min-h-screen"
      style={{ cursor: cursorCss }}
    >
      <div>
        <Navbar />

        {/* Global fixed hero image (stays visible, behind text) */}
        <motion.div
          className="fixed bottom-0 left-1/2 w-[500px] h-[500px] md:w-[600px] md:h-[600px] z-10 flex items-end justify-center overflow-visible pointer-events-none"
          style={{ x: imageX, scale: imageScale }}
          initial={{ y: 100, opacity: 1 }}
          animate={{ y: 0 }}
          transition={{
            y: { delay: 0.4, duration: 1, ease: [0.43, 0.13, 0.23, 0.96] },
          }}
        >
          <img
            src="https://res.cloudinary.com/di7esue4w/image/upload/v1761421064/Screenshot_2025-10-26_010003-removebg-preview_du7whj.png"
            alt="Profile"
            className="w-full h-full object-contain object-bottom"
            style={{
              filter:
                "drop-shadow(0 20px 40px rgba(0,0,0,0.3)) brightness(1.05) contrast(1.05)",
            }}
          />
        </motion.div>

        {/* HERO */}
        <motion.section
          id="home"
          className="relative min-h-screen flex items-center justify-center overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          style={{ opacity: heroOpacity }}
        >
          <div className="relative w-full max-w-7xl h-screen flex items-center justify-center px-8">
            {/* Left Side - Video Editor */}
            <motion.div
              className="absolute left-0 top-[15%] w-1/2 flex flex-col items-end pr-16 cursor-pointer"
              onMouseEnter={() => setHoveredSide("left")}
              onMouseLeave={() => setHoveredSide(null)}
              animate={{
                x: hoveredSide === "right" ? -50 : 0,
                opacity: hoveredSide === "right" ? 0.3 : 1,
              }}
              transition={{ duration: 0.5, ease: [0.43, 0.13, 0.23, 0.96] }}
            >
              <motion.h2
                className="text-6xl md:text-8xl font-bold text-gray-900 mb-4"
                style={{ fontFamily: "'Bebas Neue', 'Oswald', sans-serif" }}
                initial={{ x: -50, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                video editor
              </motion.h2>
              <motion.p
                className="text-gray-600 text-lg text-right max-w-md"
                initial={{ x: -50, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.15 }}
                viewport={{ once: true }}
              >
                Creative storyteller specializing in cinematic editing, color
                grading, and visual effects.
              </motion.p>
              <motion.div
                className="mt-8 space-y-2 text-right text-gray-400 font-mono text-sm"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.25 }}
                viewport={{ once: true }}
              >
                <div>Adobe Premiere Pro</div>
                <div>DaVinci Resolve</div>
                <div>After Effects</div>
                <div>Final Cut Pro</div>
              </motion.div>
            </motion.div>

            {/* Right Side - Content Creator */}
            <motion.div
              className="absolute right-0 top-[15%] w-1/2 flex flex-col items-start pl-16 cursor-pointer"
              onMouseEnter={() => setHoveredSide("right")}
              onMouseLeave={() => setHoveredSide(null)}
              animate={{
                x: hoveredSide === "left" ? 50 : 0,
                opacity: hoveredSide === "left" ? 0.3 : 1,
              }}
              transition={{ duration: 0.5, ease: [0.43, 0.13, 0.23, 0.96] }}
            >
              <motion.h2
                className="text-6xl md:text-8xl font-bold text-gray-900 mb-4"
                style={{ fontFamily: "'Bebas Neue', 'Oswald', sans-serif" }}
                initial={{ x: 50, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                &lt;content creator&gt;
              </motion.h2>
              <motion.p
                className="text-gray-600 text-lg max-w-md"
                initial={{ x: 50, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.15 }}
                viewport={{ once: true }}
              >
                Digital storyteller who creates engaging content across multiple
                platforms and formats.
              </motion.p>
              <motion.div
                className="mt-8 space-y-2 text-gray-400 font-mono text-sm"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.25 }}
                viewport={{ once: true }}
              >
                <div>&lt;storytelling/&gt;</div>
                <div>&lt;brand_strategy/&gt;</div>
                <div>&lt;visual_design/&gt;</div>
                <div>&lt;team_leadership/&gt;</div>
              </motion.div>
            </motion.div>

            {/* Name at top */}
            <motion.div
              className="absolute top-8 left-1/2 -translate-x-1/2 text-center z-30"
              initial={{ y: -30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              <h1
                className="text-3xl md:text-4xl font-bold text-gray-900 mb-1"
                style={{ fontFamily: "'Bebas Neue', 'Oswald', sans-serif" }}
              >
                SHARVANA KOTHA
              </h1>
              <p className="text-gray-500 text-xs tracking-widest">
                PORTFOLIO 2025
              </p>
            </motion.div>
          </div>
        </motion.section>

        {/* ABOUT */}
        <motion.section
          id="about"
          className="relative z-30 h-[300vh] bg-transparent"
          style={{ opacity: aboutOpacity }}
        >
          <div className="sticky top-0 min-h-screen flex items-center py-24">
            <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 gap-16 items-center w-full">
              {/* Left copy */}
              <motion.div
                style={{ x: aboutX }}
                className="space-y-6 relative z-30"
              >
                <p className="text-sm text-gray-500 tracking-widest uppercase">
                  About Me
                </p>
                <h2
                  className="text-5xl md:text-6xl font-bold text-gray-900"
                  style={{ fontFamily: "'Bebas Neue', 'Oswald', sans-serif" }}
                >
                  Crafting Stories
                  <br />
                  Through Visuals
                </h2>
                <p className="text-lg text-gray-700 leading-relaxed">
                  I'm a passionate video editor and content creator with over 5
                  years of experience
                  <br /> transforming raw footage into compelling visual
                  narratives. My expertise <br />
                  spans cinematic editing, color grading, motion graphics,{" "}
                  <br />
                  and visual effects.
                </p>
                <p className="text-lg text-gray-700 leading-relaxed">
                  I believe every frame tells a story. From commercial projects
                  to creative content,
                  <br /> I deliver work that resonates with audiences.
                </p>
                <div className="flex gap-4 pt-2">
                  <button className="px-8 py-3 bg-gray-900 text-white rounded-full font-medium hover:bg-gray-800 transition-colors">
                    View My Work
                  </button>
                  <button className="px-8 py-3 border-2 border-gray-900 text-gray-900 rounded-full font-medium hover:bg-gray-900 hover:text-white transition-colors">
                    Download CV
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.section>
      </div>
      {/* WORK */}
      <section id="work" className="relative z-40 bg-white py-16 md:py-24">
        <div>
          <div className="mb-10 md:mb-14">
            {/* <p className="text-sm text-gray-500 tracking-widest uppercas text-center">Work</p> */}
            <h2
              className="text-4xl md:text-5xl font-bold text-gray-900 text-center"
              style={{ fontFamily: "'Bebas Neue', 'Oswald', sans-serif" }}
            >
              Featured Projects
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 w-screen">
            {[
              // Coverr CDN demo clips (replace with your own)
              {
                src: "https://youtube.com/shorts/dfp0n4wtiko?si=zxvPaz4twnveXOFe",
                poster:
                  "https://coverr.co/images/videos/thumbnails/a-slice-of-orange-4281.jpg",
                label: "Commercial",
              },
              {
                src: "https://cdn.coverr.co/videos/coverr-cyclist-ride-9762/1080p.mp4",
                poster:
                  "https://coverr.co/images/videos/thumbnails/cyclist-ride-9762.jpg",
                label: "Sports",
              },
              {
                src: "https://cdn.coverr.co/videos/coverr-pouring-soda-5370/1080p.mp4",
                poster:
                  "https://coverr.co/images/videos/thumbnails/pouring-soda-5370.jpg",
                label: "Product",
              },
              {
                src: "https://cdn.coverr.co/videos/coverr-colorful-powder-explosion-9964/1080p.mp4",
                poster:
                  "https://coverr.co/images/videos/thumbnails/colorful-powder-explosion-9964.jpg",
                label: "Visual FX",
              },
              {
                src: "https://cdn.coverr.co/videos/coverr-hamburger-4136/1080p.mp4",
                poster:
                  "https://coverr.co/images/videos/thumbnails/hamburger-4136.jpg",
                label: "Food",
              },
              {
                src: "https://cdn.coverr.co/videos/coverr-sunrise-over-the-mountains-1150/1080p.mp4",
                poster:
                  "https://coverr.co/images/videos/thumbnails/sunrise-over-the-mountains-1150.jpg",
                label: "Cinematic",
              },
              {
                src: "https://cdn.coverr.co/videos/coverr-typing-on-a-computer-5173/1080p.mp4",
                poster:
                  "https://coverr.co/images/videos/thumbnails/typing-on-a-computer-5173.jpg",
                label: "Corporate",
              },
              {
                src: "https://cdn.coverr.co/videos/coverr-ice-cubes-3232/1080p.mp4",
                poster:
                  "https://coverr.co/images/videos/thumbnails/ice-cubes-3232.jpg",
                label: "Beverage",
              },
              {
                src: "https://cdn.coverr.co/videos/coverr-night-drive-3071/1080p.mp4",
                poster:
                  "https://coverr.co/images/videos/thumbnails/night-drive-3071.jpg",
                label: "Automotive",
              },
            ].map((v, i) => (
              <div
                key={i}
                className="group relative overflow-hidden bg-black aspect-video cursor-pointer"
              >
                <video
                  className="w-full h-full object-cover transition-all duration-500 group-hover:scale-[1.03]"
                  src={v.src}
                  poster={v.poster}
                  muted
                  playsInline
                  preload="metadata"
                  onMouseEnter={(e) => {
                    try {
                      e.currentTarget.currentTime = 0;
                      e.currentTarget.play();
                    } catch (_) {}
                  }}
                  onMouseLeave={(e) => {
                    try {
                      e.currentTarget.pause();
                      e.currentTarget.currentTime = 0;
                    } catch (_) {}
                  }}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="pointer-events-none absolute left-3 bottom-3 text-white text-sm tracking-wide">
                  {v.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section
        id="skills"
        ref={skillsSectionRef}
        className="relative z-40 bg-[#0b0f14] text-gray-100 py-20 md:py-28"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between rounded-xl border border-gray-800 bg-[#0f141b] px-4 py-3 mb-6">
            <div className="flex items-center gap-3 text-sm text-gray-300">
              <span className="px-2 py-1 rounded bg-gray-800/70">File</span>
              <span className="px-2 py-1 rounded bg-gray-800/70">Edit</span>
              <span className="px-2 py-1 rounded bg-gray-800/70">Sequence</span>
              <span className="px-2 py-1 rounded bg-gray-800/70">Window</span>
              <span className="px-2 py-1 rounded bg-gray-800/70">Help</span>
            </div>
            <div className="flex items-center gap-3 text-gray-400">
              <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_2px_rgba(16,185,129,.6)]" />
              <div className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_10px_2px_rgba(245,158,11,.6)]" />
              <div className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_10px_2px_rgba(244,63,94,.6)]" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-gray-800 bg-[#0f141b] p-4">
              <div className="text-xs uppercase tracking-widest text-gray-400 mb-3">
                Project
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {SKILLS.map((s) => {
                  const active = selectedSkill?.id === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={(e) => handleSkillClick(s, e)}
                      className={`group relative overflow-hidden rounded-lg border ${
                        active
                          ? "border-cyan-400 shadow-[0_0_0_1px_rgba(34,211,238,.5),0_0_20px_2px_rgba(34,211,238,.15)]"
                          : "border-gray-700"
                      } bg-[#111821] px-3 py-3 text-left hover:border-cyan-400 transition-colors`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg" aria-hidden>
                          {s.icon}
                        </span>
                        <span className="text-sm text-gray-200">{s.name}</span>
                      </div>
                      {ripple && active && (
                        <span
                          className="pointer-events-none absolute inset-0 rounded-lg"
                          style={{
                            background: `radial-gradient(600px circle at ${ripple.x}px ${ripple.y}px, rgba(34,211,238,.18), transparent 40%)`,
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-gray-800 bg-[#0f141b] p-4">
              <div className="text-xs uppercase tracking-widest text-gray-400 mb-3">
                Preview
              </div>
              <div className="relative aspect-video rounded-lg bg-black/60 border border-gray-700 overflow-hidden">
                <div ref={skillsCanvasRef} className="absolute inset-0" />
                {selectedSkill ? (
                  <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/60 to-transparent">
                    <div className="p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg">{selectedSkill.icon}</span>
                        <span className="font-semibold">
                          {selectedSkill.name}
                        </span>
                      </div>
                      <div className="text-xs text-gray-300 grid grid-cols-2 gap-2">
                        <div>Experience: {selectedSkill.years} yrs</div>
                        <div>Projects: {selectedSkill.projects}+</div>
                        <div>Level: {selectedSkill.expertise}</div>
                        <div>Tools: {selectedSkill.tools.join(", ")}</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-0 grid place-items-center text-gray-500 text-sm">
                    Select a skill to preview
                  </div>
                )}
                <div className="absolute left-0 right-0 bottom-0 h-8 bg-[#0f141b]/80 border-t border-gray-700">
                  <div
                    className="h-full bg-cyan-400/25 transition-[width] duration-100 linear"
                    style={{
                      width: `${Math.max(0, Math.min(100, playhead * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-gray-800 bg-[#0f141b] p-4">
            <div className="text-xs uppercase tracking-widest text-gray-400 mb-3">
              Timeline
            </div>
            <div
              ref={(el) => {
                playheadRef.current = el;
                timelineRef.current = el;
              }}
              onPointerDown={onScrubDown}
              className="relative h-28 rounded-lg bg-[#0b0f14] border border-gray-700 overflow-hidden cursor-col-resize"
            >
              {/* channel guides */}
              <div
                className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                  backgroundImage:
                    "linear-gradient(to bottom, transparent 0, transparent 28px, #fff 28px, #fff 29px, transparent 29px)",
                }}
              />
              <div id="timeline-clips" className="relative h-full">
                {timelineClips.map((c, idx) => (
                  <div
                    key={c.uid}
                    data-uid={c.uid}
                    data-width={c.widthPct}
                    onPointerDown={onClipPointerDown(c.uid, c.channel)}
                    className="absolute top-2 left-2 h-8 md:h-10 rounded-md shadow-[0_0_0_1px_rgba(0,0,0,.4),0_0_12px_2px_rgba(59,130,246,.15)] cursor-grab active:cursor-grabbing"
                    style={{
                      background: c.color,
                      width: c.widthPct,
                      transform: `translateY(${idx * 36}px)`,
                    }}
                    ref={(el) => {
                      if (el) clipRefs.current[c.uid] = el;
                    }}
                  >
                    <div className="h-full w-full flex items-center gap-2 px-3 text-xs font-medium text-white">
                      <span>{c.icon}</span>
                      <span>{c.name}</span>
                      <span className="ml-auto text-[10px] opacity-80">
                        {c.channel}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setTimelineClips((prev) =>
                            prev.filter((x) => x.uid !== c.uid)
                          );
                          clickSound.current && clickSound.current();
                        }}
                        className="ml-2 text-[10px] px-1 rounded bg-black/25 hover:bg-black/40"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
                {/* playhead */}
                <div
                  className="absolute top-0 bottom-0 w-px bg-cyan-400 shadow-[0_0_8px_1px_rgba(34,211,238,.6)]"
                  style={{ left: `${playhead * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* NODE GRAPH */}
          <div className="mt-6 rounded-xl border border-gray-800 bg-[#0f141b] p-4">
            <div className="text-xs uppercase tracking-widest text-gray-400 mb-3">
              Node Graph
            </div>
            <div className="rounded-lg border border-gray-700 bg-[#0b0f14] overflow-hidden">
              <svg viewBox="0 0 800 260" className="w-full h-[220px]">
                {/* connections */}
                {timelineClips.slice(1).map((c, i) => (
                  <g key={`edge-${c.uid}`}>
                    <defs>
                      <linearGradient
                        id={`grad-${i}`}
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="0"
                      >
                        <stop offset="0%" stopColor="#22d3ee" />
                        <stop offset="100%" stopColor="#a78bfa" />
                      </linearGradient>
                    </defs>
                    <path
                      d={`M ${120 + i * 130} 80 C ${180 + i * 130} 120, ${
                        170 + i * 130
                      } 150, ${240 + i * 130} 170`}
                      stroke={`url(#grad-${i})`}
                      strokeWidth="2"
                      fill="none"
                      strokeDasharray="6 6"
                    />
                  </g>
                ))}
                {/* nodes */}
                {timelineClips.map((c, i) => (
                  <g key={`node-${c.uid}`}>
                    <rect
                      x={100 + i * 130}
                      y={60 + (i % 2) * 60}
                      width="120"
                      height="48"
                      rx="8"
                      fill="#111827"
                      stroke="#374151"
                    />
                    <text
                      x={110 + i * 130}
                      y={88 + (i % 2) * 60}
                      fill="#e5e7eb"
                      fontSize="12"
                    >
                      {c.icon} {c.name}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section
        id="contact"
        ref={contactSectionRef}
        className="relative z-40 bg-white py-20 md:py-28"
      >
        <div className="max-w-5xl mx-auto px-6 md:px-8">
          <div className="mb-10 text-center">
            <p className="text-sm text-gray-500 tracking-widest uppercase">
              Contact
            </p>
            <h2
              className="text-4xl md:text-5xl font-bold text-gray-900"
              style={{ fontFamily: "'Bebas Neue', 'Oswald', sans-serif" }}
            >
              Let’s Create Together
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-1 space-y-4">
              <div className="rounded-2xl border border-gray-200 p-5">
                <div className="text-sm text-gray-500">Email</div>
                <a
                  href="mailto:hello@example.com"
                  className="text-gray-900 font-medium hover:underline"
                >
                  hello@example.com
                </a>
              </div>
              <div className="rounded-2xl border border-gray-200 p-5">
                <div className="text-sm text-gray-500">Location</div>
                <div className="text-gray-900 font-medium">
                  Open to remote and on-site
                </div>
              </div>
              <div className="rounded-2xl border border-gray-200 p-5">
                <div className="text-sm text-gray-500">Availability</div>
                <div className="text-gray-900 font-medium">
                  Accepting new projects
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="rounded-2xl border border-gray-200 p-6 md:p-8 shadow-sm">
                {sent && (
                  <div className="mb-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 text-sm">
                    Thanks! Your message has been sent. I’ll get back soon.
                  </div>
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const errs = {};
                    if (!form.name.trim()) errs.name = "Name is required";
                    if (!/^([^\s@]+)@([^\s@]+)\.[^\s@]+$/.test(form.email))
                      errs.email = "Enter a valid email";
                    if (form.message.trim().length < 10)
                      errs.message = "Please write at least 10 characters";
                    setErrors(errs);
                    if (Object.keys(errs).length) {
                      return;
                    }
                    setSending(true);
                    setTimeout(() => {
                      setSending(false);
                      setSent(true);
                    }, 800);
                  }}
                  className="space-y-5"
                >
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Name
                    </label>
                    <input
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      className={`contact-field w-full rounded-xl border px-4 py-3 focus:outline-none focus:ring-2 ${
                        errors.name
                          ? "border-rose-300 focus:ring-rose-200"
                          : "border-gray-300 focus:ring-gray-900/30"
                      }`}
                      placeholder="Your name"
                    />
                    {errors.name && (
                      <div className="mt-1 text-xs text-rose-600">
                        {errors.name}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      className={`contact-field w-full rounded-xl border px-4 py-3 focus:outline-none focus:ring-2 ${
                        errors.email
                          ? "border-rose-300 focus:ring-rose-200"
                          : "border-gray-300 focus:ring-gray-900/30"
                      }`}
                      placeholder="you@example.com"
                    />
                    {errors.email && (
                      <div className="mt-1 text-xs text-rose-600">
                        {errors.email}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">
                      Project Details
                    </label>
                    <textarea
                      rows="6"
                      value={form.message}
                      onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                      }
                      className={`contact-field w-full rounded-xl border px-4 py-3 focus:outline-none focus:ring-2 ${
                        errors.message
                          ? "border-rose-300 focus:ring-rose-200"
                          : "border-gray-300 focus:ring-gray-900/30"
                      }`}
                      placeholder="Tell me about your project, scope and timeline"
                    />
                    {errors.message && (
                      <div className="mt-1 text-xs text-rose-600">
                        {errors.message}
                      </div>
                    )}
                  </div>
                  <div className="pt-2 flex gap-3">
                    <button
                      disabled={sending}
                      type="submit"
                      className={`contact-field px-6 py-3 rounded-full text-white font-medium transition-colors ${
                        sending
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-gray-900 hover:bg-gray-800"
                      }`}
                    >
                      {sending ? "Sending…" : "Send Message"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setForm({ name: "", email: "", message: "" });
                        setErrors({});
                        setSent(false);
                      }}
                      className="px-6 py-3 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      Reset
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MainContent;
