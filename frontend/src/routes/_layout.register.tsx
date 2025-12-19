import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { ArrowLeftIcon } from '@heroicons/react/20/solid'
import { UserPlusIcon } from '@heroicons/react/24/outline'
import { useMutation } from '@tanstack/react-query'
import RegisterForm from '~/components/register_page/RegisterForm'
import { RegisterFormType, RegisterPayloadType } from '~/types/registerType'
import TakePhoto from '~/components/register_page/TakePhoto'
import toast from 'react-hot-toast'
import api from '~/utils/api'

export const Route = createFileRoute('/_layout/register')({
  component: RegisterPage,
})

function RegisterPage() {
  const [step, setStep] = useState('fillForm')
  const [formValues, setFormValues] = useState<RegisterFormType>({
    name: '',
    email: '',
    password: ''
  })
  const [capturedImages, setCapturedImages] = useState<string[]>([])
  const navigate = useNavigate({ from: '/register' })

  function handleSubmit() {
    toast.promise(
      registerUser.mutateAsync({
        ...formValues,
        images: capturedImages,
      }),
      {
        loading: 'Menambahkan pengguna...',
        success: <p>Pengguna baru berhasil ditambahkan</p>,
        error: <p>Tidak berhasil menambahkan pengguna baru</p>,
      }
    )
  }

  const registerUser = useMutation({
    mutationFn: async (data: RegisterPayloadType) => {
      const res = await api.post('/api/register', data)
      return res.data
    },
    onSuccess: () => {
      navigate({ to: '/' })
    },
    onError: (error) => {
      console.error(error)
    }
  })

  return (
    <>
      {
        step == 'fillForm' &&
        <>
          <div className='flex items-center gap-1 h-6 absolute left-0 top-0 mt-10 ml-10'>
            <UserPlusIcon className='h-6' />
            <label className='text-lg'>Tambah pengguna baru</label>
          </div>
          <div className='mt-20 px-10 flex justify-center max-md:text-sm max-sm:text-xs'>
            <RegisterForm
              formValues={formValues}
              setFormValues={setFormValues}
              nextStep={() => setStep('takePhoto')}
            />
          </div>
        </>
      }
      {
        step == 'takePhoto' &&
        <>
          <div onClick={() => setStep('fillForm')} className='flex items-center gap-1 h-6 absolute left-0 top-0 mt-10 ml-10 cursor-pointer active:scale-95 z-30'>
            <ArrowLeftIcon className='h-6' />
            <p className='text-lg'>Kembali</p>
          </div>
          <TakePhoto
            capturedImages={capturedImages}
            setCapturedImages={setCapturedImages}
            handleSubmit={handleSubmit}
            submitting={registerUser.isPending}
          />
        </>
      }
    </>
  )
}
