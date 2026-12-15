import { useEffect, useState } from "react";

export function useCurrentTime() {
    const [currentTime, setCurrentTime] = useState(0);

    useEffect(() => {
        const updateTime = () => setCurrentTime(Date.now());
        updateTime();
        const interval = window.setInterval(updateTime, 60_000);
        return () => window.clearInterval(interval);
    }, []);

    return currentTime;
}
