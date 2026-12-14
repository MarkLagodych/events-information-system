import { useCallback, useEffect, useState } from "react";

export function useNotice() {
    const [notice, setNotice] = useState("");

    const flash = useCallback((message: string) => {
        setNotice(message);
        window.setTimeout(() => setNotice(""), 2600);
    }, []);

    return { notice, flash };
}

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
