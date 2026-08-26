import Button from "./Button"

interface ErrorFallbackProps {
  error: Error
  resetError: () => void
}

export default function ErrorFallback({ resetError }: ErrorFallbackProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 max-w-md text-center">
        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">Terjadi Kesalahan</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Terjadi kesalahan yang tidak terduga. Silakan coba lagi.</p>
        <Button onClick={resetError}>Coba Lagi</Button>
      </div>
    </div>
  )
}
