import { Bars3Icon } from '@heroicons/react/20/solid'
import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

export function MenuButton() {
    const [menuVisible, setMenuVisible] = useState<boolean>(false)
    const menuRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setMenuVisible(false)
            }
        }

        document.addEventListener("mousedown", handleClickOutside)
        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
        }
    }, [])

    return (
        <div ref={menuRef} className='relative flex flex-col items-end mt-10 mx-10 z-20'>
            <Bars3Icon
                onClick={() => setMenuVisible(!menuVisible)}
                className='h-6 cursor-pointer active:scale-95'
            />
            {
                menuVisible &&
                <div className='bg-white min-w-28 w-max py-1 border rounded absolute top-6'>
                    <Link
                        to="/"
                        className=''
                    >
                        <div
                            onClick={() => {
                                setMenuVisible(false)
                            }}
                            className='cursor-pointer hover:bg-gray-200 py-1 px-5'
                        >
                            Pengenalan wajah
                        </div>
                    </Link>
                    <Link
                        to="/register"
                        className=''
                    >
                        <div
                            onClick={() => {
                                setMenuVisible(false)
                            }}
                            className='cursor-pointer hover:bg-gray-200 py-1 px-5'
                        >
                            Tambah pengguna baru
                        </div>
                    </Link>
                </div>
            }
        </div>
    )
}