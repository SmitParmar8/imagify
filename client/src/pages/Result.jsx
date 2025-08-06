import React, { useContext, useState } from 'react'
import { assets } from '../assets/assets'
import { AppContext } from '../context/AppContext'
import { motion } from 'framer-motion'
import ResultPageChatbot from '../components/ResultPageChatbot'
import ImageFilters from '../components/ImageFilters'

const Result = () => {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isImageLoaded, setIsImageLoaded] = useState(false)
  const [image, setImage] = useState(assets.sample_img_1)
  const [originalImage, setOriginalImage] = useState(null)
  const [filteredImage, setFilteredImage] = useState(null)

  const { generateImage } = useContext(AppContext)

  const handleUsePrompt = (suggestedPrompt) => {
    setInput(suggestedPrompt)
  }

  const onSubmitHandler = async (e) => {
    e.preventDefault()
    setLoading(true)

    if (input) {
      const generatedImage = await generateImage(input)
      if (generatedImage) {
        setIsImageLoaded(true)
        setImage(generatedImage)
        setOriginalImage(generatedImage)
        setFilteredImage(generatedImage)
      }
    }
    setLoading(false)
  }

  const handleFilteredImage = (filteredImageUrl) => {
    setFilteredImage(filteredImageUrl)
    setImage(filteredImageUrl)
  }

  const generateAnother = () => {
    setIsImageLoaded(false)
    setOriginalImage(null)
    setFilteredImage(null)
    setImage(assets.sample_img_1)
  }

  const downloadCurrentImage = () => {
    const link = document.createElement('a')
    link.href = filteredImage || image
    link.download = `imagify-${Date.now()}.png`
    link.click()
  }

  return (
    <>
      <motion.div 
        className='flex flex-col min-h-[90vh] justify-center items-center px-4'
        initial={{ opacity: 0.2, y: 100 }}
        transition={{ duration: 1 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        {/* Input Section - Only show when no image is loaded */}
        {!isImageLoaded && (
          <form onSubmit={onSubmitHandler} className="flex flex-col items-center">
            <div>
              <div className='relative'>
                <img className='max-w-sm rounded' src={image} alt="" />
                <span className={`absolute bottom-0 left-0 h-1 bg-blue-500 ${loading ? 'w-full transition-all duration-[10s]' : 'w-0'}`} />
              </div>
              <p className={!loading ? 'hidden' : ''}>Loading.....</p>
            </div>

            {/* ✅ ENHANCED: Larger input box */}
            <div className='flex w-full max-w-2xl bg-neutral-500 text-white p-1 mt-10 rounded-full'>
              <input 
                onChange={e => setInput(e.target.value)} 
                value={input} 
                className='flex-1 bg-transparent outline-none ml-10 max-sm:w-20 grey-placeholder text-lg py-2' 
                type="text" 
                placeholder='Describe what you want to generate' 
              />
              <button 
                type='submit' 
                className='bg-zinc-900 px-12 sm:px-18 py-4 rounded-full text-base'
                disabled={loading}
              >
                {loading ? 'Generating...' : 'Generate'}
              </button>
            </div>
          </form>
        )}

        {/* Side-by-Side Layout for Image + Filters */}
        {isImageLoaded && (
          <div className="w-full max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              
              {/* Left Side - Image */}
              <div className="flex flex-col items-center space-y-6">
                <div className='relative'>
                  <img 
                    className='w-full max-w-lg rounded-lg shadow-lg' 
                    src={image} 
                    alt="Generated" 
                  />
                </div>
                
                {/* Action Buttons */}
                <div className='flex gap-3 flex-wrap justify-center text-sm'>
                  <button 
                    onClick={generateAnother} 
                    className='bg-transparent border-2 border-zinc-900 text-black px-6 py-3 rounded-full cursor-pointer hover:bg-zinc-100 transition-colors'
                  >
                    Generate Another
                  </button>
                  <button 
                    onClick={downloadCurrentImage} 
                    className='bg-zinc-900 text-white px-8 py-3 rounded-full cursor-pointer hover:bg-zinc-800 transition-colors'
                  >
                    Download
                  </button>
                </div>
              </div>

              {/* Right Side - Filters */}
              <div className="flex items-start">
                <ImageFilters 
                  originalImage={originalImage}
                  onFilteredImage={handleFilteredImage}
                />
              </div>
            </div>
          </div>
        )}

      </motion.div>

      {/* Floating Chatbot */}
      {!loading && (
        <ResultPageChatbot 
          onUsePrompt={handleUsePrompt} 
          currentPrompt={input}
        />
      )}
    </>
  )
}

export default Result
