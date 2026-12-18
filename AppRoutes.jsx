import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from '../layout/MainLayout'
import PessoaFormOO from '../components/cadastrapessoa/PessoaFormOO'
import ListaPessoas from '../components/listapessoas/ListaPessoas'
import VisualizaPessoa from '../components/visualizapessoa/VisualizaPessoa'
import { NaoEncontrado } from '../components/Comuns'
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Navigate to="/cadastrar" replace />} />
        <Route path="cadastrar" element={<PessoaFormOO key="nova" />} />
        <Route path="editar/:tipo/:id" element={<PessoaFormOO key="edicao" />} />
        <Route path="listar" element={<ListaPessoas />} />
        <Route path="visualizar/:tipo/:id" element={<VisualizaPessoa />} />
        <Route path="*" element={<NaoEncontrado />} />
      </Route>
    </Routes>
  )
}
