import { createFileRoute, Outlet } from '@tanstack/react-router'
import { MenuButton } from '~/components/MenuButton'

export const Route = createFileRoute('/_layout')({
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <>
            <div className='flex justify-center w-full'>
                <div className='relative w-full max-w-[1300px]'>
                    <MenuButton />
                    <Outlet />
                </div>
            </div>
        </>
    )
}
