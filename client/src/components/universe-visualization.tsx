import { motion } from "framer-motion";

export default function UniverseVisualization() {
  return (
    <div className="relative">
      <motion.div 
        className="w-64 h-64 md:w-80 md:h-80 relative"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      >
        {/* Outer ring */}
        <motion.div 
          className="absolute inset-0 rounded-full border-2 border-cyan-500 opacity-80"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
        
        {/* Middle ring */}
        <motion.div 
          className="absolute inset-4 rounded-full border border-blue-500 opacity-60"
          animate={{ rotate: -360 }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        />
        
        {/* Inner ring */}
        <motion.div 
          className="absolute inset-8 rounded-full border border-teal-600 opacity-40"
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        />
        
        {/* Core */}
        <motion.div 
          className="absolute inset-16 rounded-full bg-gradient-radial from-cyan-500 to-transparent opacity-20"
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.4, 0.2]
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Center dot */}
        <motion.div 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-cyan-400 rounded-full"
          animate={{ 
            scale: [1, 1.5, 1],
            boxShadow: [
              "0 0 20px #00FFFF",
              "0 0 40px #00FFFF, 0 0 60px #00FFFF",
              "0 0 20px #00FFFF"
            ]
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </div>
  );
}