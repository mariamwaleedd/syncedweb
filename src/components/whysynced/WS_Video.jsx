import React, { useEffect, useRef } from 'react';
import hugsVideo from '../../vids/hugs.mp4';
import overlayImg from '../../imgs/overlay.webp';

const WS_Video = ({ isAr }) => {
    const videoRef = useRef(null);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) video.play().catch(() => {});
            else video.pause();
        }, { rootMargin: '300px 0px' });
        observer.observe(video);
        return () => observer.disconnect();
    }, []);

    return (
        <section className="ws-video-section">
            <div className="ws-video-container">
                <video ref={videoRef} loop muted playsInline preload="none" className="ws-bg-video">
                    <source src={hugsVideo} type="video/mp4" />
                </video>
                <img loading="lazy" src={overlayImg} alt="" className="ws-video-img-overlay" />
                <div className="ws-video-text-overlay">
                    <h2>
                        {isAr ? "ماذا تنتظر؟" : "What are you waiting for?"} 
                        <br /> 
                        <i>{isAr ? "انضم لسينكد الآن." : "join Synced now."}</i>
                    </h2>
                </div>
            </div>
        </section>
    );
};

export default WS_Video;