import { useForm } from "@tanstack/react-form"
import { useMutation } from "@tanstack/react-query"
import toast from 'react-hot-toast'
import { CheckEmailType, RegisterFormType } from "~/types/registerType";
import api from "~/utils/api";

function RegisterForm({
    formValues,
    setFormValues,
    nextStep
}: {
    formValues: RegisterFormType;
    setFormValues: React.Dispatch<React.SetStateAction<RegisterFormType>>;
    nextStep: () => void
}) {
    const form = useForm({
        defaultValues: formValues,
        onSubmit: async ({ value }) => {
            try {
                const data: CheckEmailType = await checkEmail.mutateAsync(value.email)
                if (data.available) {
                    setFormValues(value)
                    nextStep()
                } else {
                    toast.error("Email sudah terdaftar.")
                }
            } catch (error) {
                console.error(error)
            }
        },
    })

    const checkEmail = useMutation({
        mutationFn: async (email: string) => {
            const res = await api.post("/api/check-email", { email })
            return res.data
        }
    })

    return (
        <>
            <form
                onSubmit={(e) => {
                    e.preventDefault()
                    form.handleSubmit()
                }}
                className='flex flex-col gap-5 w-full max-w-[600px] p-5 border rounded'
            >
                <form.Field
                    name="name"
                    validators={{
                        onChange: ({ value }) => (!value ? "Nama harus diisi" : undefined),
                    }}
                >
                    {(field) => (
                        <div className='flex justify-between'>
                            <label className='w-20'>Nama<span className='text-red-500'>*</span></label>
                            <div className='w-full max-w-[400px]'>
                                <input
                                    type="text"
                                    autoComplete='name'
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                    className='w-full h-10 px-3 border rounded'
                                />
                                {field.state.meta.errors[0] && (
                                    <p className='text-red-500 mt-1'>{field.state.meta.errors[0]}</p>
                                )}
                            </div>
                        </div>
                    )}
                </form.Field>
                <form.Field
                    name="email"
                    validators={{
                        onChange: ({ value }) =>
                            !value
                                ? "Email harus diisi"
                                : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
                                    ? "Email tidak valid"
                                    : undefined,
                    }}
                >
                    {(field) => (
                        <div className='flex justify-between'>
                            <label className='w-20'>Email<span className='text-red-500'>*</span></label>
                            <div className='w-full max-w-[400px]'>
                                <input
                                    type="email"
                                    autoComplete='email'
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                    className='w-full h-10 px-3 border rounded'
                                />
                                {field.state.meta.errors[0] && (
                                    <p className='text-red-500 mt-1'>{field.state.meta.errors[0]}</p>
                                )}
                            </div>
                        </div>
                    )}
                </form.Field>
                <form.Field
                    name="password"
                    validators={{
                        onChange: ({ value }) =>
                            !value ? "Password harus diisi" : value.length < 6 ? "Password minimal terdiri dari 6 karakter" : undefined,
                    }}
                >
                    {(field) => (
                        <div className='flex justify-between'>
                            <label className='w-20'>Password<span className='text-red-500'>*</span></label>
                            <div className='w-full max-w-[400px]'>
                                <input
                                    type="password"
                                    autoComplete='new-password'
                                    value={field.state.value}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                    className='w-full h-10 px-3 border rounded'
                                />
                                {field.state.meta.errors[0] && (
                                    <p className='text-red-500 mt-1'>{field.state.meta.errors[0]}</p>
                                )}
                            </div>
                        </div>
                    )}
                </form.Field>
                <form.Subscribe>
                    {() => (
                        <div className='flex justify-center'>
                            <button
                                disabled={checkEmail.isPending}
                                type='submit'
                                className='h-10 bg-black w-fit text-white px-5 rounded hover:bg-gray-700 active:scale-95 disabled:bg-gray-400 disabled:cursor-not-allowed'
                            >
                                {checkEmail.isPending ? <span className="loader h-6"></span> : 'Lanjut'}
                            </button>
                        </div>
                    )}
                </form.Subscribe>
            </form>
        </>
    )
}

export default RegisterForm