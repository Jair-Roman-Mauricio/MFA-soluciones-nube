import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export const FuturisticBackground = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const shapes = gsap.utils.toArray('.geo-shape');

      shapes.forEach((shape) => {
        // Posicionamiento inicial
        gsap.set(shape, {
          x: gsap.utils.random(0, window.innerWidth),
          y: gsap.utils.random(0, window.innerHeight),
          scale: gsap.utils.random(0.2, 1.5),
          opacity: gsap.utils.random(0.05, 0.2),
          rotation: gsap.utils.random(0, 360)
        });

        // Movimiento etéreo
        const move = () => {
          gsap.to(shape, {
            x: `+=${gsap.utils.random(-200, 200)}`,
            y: `+=${gsap.utils.random(-200, 200)}`,
            rotation: `+=${gsap.utils.random(-90, 90)}`,
            duration: gsap.utils.random(10, 20),
            ease: "sine.inOut",
            onComplete: move
          });
        };

        move();

        // Pulsación de escala y opacidad
        gsap.to(shape, {
          scale: '*=1.2',
          opacity: '+=0.1',
          duration: gsap.utils.random(3, 7),
          repeat: -1,
          yoyo: true,
          ease: "power1.inOut"
        });
      });

      // Animación sutil de los glows de fondo
      gsap.to('.bg-glow', {
        scale: 1.2,
        duration: 10,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 2
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="fixed inset-0 overflow-hidden pointer-events-none z-0"
      style={{ backgroundColor: '#05060f' }}
    >
      {[...Array(20)].map((_, i) => (
        <svg 
          key={i} 
          className={`geo-shape absolute w-48 h-48 ${
            i % 4 === 0 ? 'text-neon-violet' : 
            i % 4 === 1 ? 'text-celestial-light' : 
            i % 4 === 2 ? 'text-emerald-500' : 'text-blue-400'
          }`} 
          viewBox="0 0 100 100" 
          fill="none"
        >
          {i % 4 === 0 ? (
            <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
          ) : i % 4 === 1 ? (
            <path d="M50 5 L95 27.5 L95 72.5 L50 95 L5 72.5 L5 27.5 Z" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
          ) : i % 4 === 2 ? (
            <path d="M50 5 L90 35 L75 85 L25 85 L10 35 Z" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
          ) : (
            <rect x="15" y="15" width="70" height="70" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
          )}
          <circle cx="50" cy="50" r="2" fill="currentColor" opacity="0.8" />
        </svg>
      ))}
      
      <div className="bg-glow absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-[radial-gradient(circle_at_center,_#663af315_0%,_transparent_70%)] blur-[100px]"></div>
      <div className="bg-glow absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-[radial-gradient(circle_at_center,_#b6d9fc10_0%,_transparent_70%)] blur-[100px]"></div>
    </div>
  );
};
