import {defineConfig} from '@playwright/test'
export default defineConfig({
  testMatch:'**/*.spec.js',
  use:{baseURL:'http://localhost:5187',channel:'chrome',hasTouch:true,viewport:{width:390,height:844}},
  webServer:{reuseExistingServer:true,command:'npm run dev -- --port 5187 --strictPort',url:'http://localhost:5187'}
})

