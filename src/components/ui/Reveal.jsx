import { motion } from 'framer-motion'

const EASE = [0.22, 1, 0.36, 1]

/** Heading whose lines rise out of a mask when scrolled into view. */
export function RevealHeading({ lines, className = '', as: Tag = 'h2' }) {
  return (
    <Tag className={`heading [font-variation-settings:'opsz'_36] ${className}`}>
      <motion.span
        className="block"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={{ staggerChildren: 0.12 }}
      >
        {lines.map((line) => (
          <span key={line} className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
            <motion.span
              className="block"
              variants={{ hidden: { y: '115%' }, shown: { y: 0 } }}
              transition={{ duration: 1, ease: EASE }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  )
}

export function Reveal({ children, delay = 0, y = 24, className = '', ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, delay, ease: EASE }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}
