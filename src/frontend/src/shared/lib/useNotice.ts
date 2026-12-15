import { useCallback, useState } from "react";

export function useNotice() {
    const [notice, setNotice] = useState("");

    const flash = useCallback((message: string) => {
        setNotice(message);
        window.setTimeout(() => setNotice(""), 2600);
    }, []);

    return { notice, flash };
}
