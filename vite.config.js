import { defineConfig } from 'vite'

export default defineConfig({
    // Netlify phục vụ ở gốc tên miền, còn GitHub Pages phục vụ ở /Project-Ideal-Gas/
    base: process.env.NETLIFY ? '/' : '/Project-Ideal-Gas/'
})
