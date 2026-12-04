import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import UploadModal from '../components/UploadModal'
import { ArrowUpRight, BloomIcon, StarIcon } from '../components/Icons'

export default function Home() {
  const navigate = useNavigate()
  const [showUpload, setShowUpload] = useState(false)

  return (
    <div className="page home-page">
      <Header onAdd={() => setShowUpload(true)} />

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            CLASS OF 2027 · OUR SHARED ALBUM
          </div>
          <h1 className="hero-title">
            <span className="line">the days</span>
            <span className="line">
              we{' '}
              <span className="kept">
                kept.
                <BloomIcon className="kept-bloom" />
              </span>
            </span>
          </h1>
          <Link className="btn btn-dark hero-cta" to="/wall">
            add your memories
            <ArrowUpRight />
          </Link>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <StarIcon className="float-star s1" />

          <div className="polaroid polaroid-back">
            <span className="tape tape-top" />
            <div className="polaroid-face face-27">
              <span className="big-27">27</span>
              <span className="good-times">good times</span>
            </div>
          </div>

          <div className="polaroid polaroid-front">
            <div className="polaroid-face face-star">
              <StarIcon className="star-mark" />
              <span className="somewhere-together">somewhere together</span>
            </div>
            <div className="polaroid-caption">
              our favorite chapter
              <span className="sub">made of moments →</span>
            </div>
          </div>
        </div>
      </section>

      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onUploaded={() => navigate('/wall')}
        />
      )}
    </div>
  )
}
