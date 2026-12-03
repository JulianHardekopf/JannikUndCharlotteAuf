import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { CookbookPage } from './pages/CookbookPage'
import { ExhibitionPage } from './pages/ExhibitionPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RecipeEditPage } from './pages/RecipeEditPage'
import { RecipePage } from './pages/RecipePage'
import { RoomPage } from './pages/RoomPage'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="kochbuch" element={<CookbookPage />} />
        <Route path="kochbuch/neu" element={<RecipeEditPage />} />
        <Route path="kochbuch/:id" element={<RecipePage />} />
        <Route path="kochbuch/:id/bearbeiten" element={<RecipeEditPage />} />
        <Route path="werkstatt" element={<ExhibitionPage />} />
        <Route path="werkstatt/:roomId" element={<RoomPage />} />
        <Route path="anmelden" element={<LoginPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
