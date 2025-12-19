import { createContext, useContext, useEffect, useState } from "react";

type PermissionState = "granted" | "denied" | "prompt";

const CameraPermissionContext = createContext<PermissionState>("prompt");

export const CameraPermissionProvider = ({ children }: { children: React.ReactNode }) => {
    const [permission, setPermission] = useState<PermissionState>("prompt");

    useEffect(() => {
        async function checkPermission() {
            try {
                const result = await navigator.permissions.query({ name: "camera" as PermissionName });
                setPermission(result.state as PermissionState);

                result.onchange = () => {
                    setPermission(result.state as PermissionState);
                }
            } catch {
                setPermission("denied");
            }
        }
        checkPermission();
    }, []);

    return (
        <CameraPermissionContext.Provider value={permission}>
            {children}
        </CameraPermissionContext.Provider>
    );
};

export const getCameraPermission = () => useContext(CameraPermissionContext);
