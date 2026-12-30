import React, { forwardRef, useEffect, useRef, useState } from 'react';

const MODEL_VIEWER_URL = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js';

// Adds the 3D viewer script once, the first time a model is about to be seen.
const loadModelViewer = () => {
    if (document.querySelector(`script[src="${MODEL_VIEWER_URL}"]`)) return;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = MODEL_VIEWER_URL;
    document.head.appendChild(script);
};

// A <model-viewer> that downloads its model only when it is close to the screen.
const LazyModel = forwardRef((props, ref) => {
    const holderRef = useRef(null);
    const [isNear, setIsNear] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                loadModelViewer();
                setIsNear(true);
                observer.disconnect();
            }
        }, { rootMargin: '600px 0px' });
        if (holderRef.current) observer.observe(holderRef.current);
        return () => observer.disconnect();
    }, []);

    if (!isNear) return <div ref={holderRef} style={{ width: '100%', height: '100%', minHeight: 1 }} />;
    return <model-viewer ref={ref} {...props}></model-viewer>;
});

export default LazyModel;
