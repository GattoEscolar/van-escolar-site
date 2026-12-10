
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

type Foto = {
  id: string
  titulo: string
  legenda: string
  url_imagem: string
  ordem: number
  ativo: boolean
}

const BUCKET_FOTOS = 'van-fotos'

export default function FotosAdmin() {
  const [fotos, setFotos] = useState<Foto[]>([])
  const [arquivo, setArquivo] = useState<File | null>(null)
  const [titulo, setTitulo] = useState('')
  const [legenda, setLegenda] = useState('')
  const [ordem, setOrdem] = useState('1')
  const [carregando, setCarregando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [mensagem, setMensagem] = useState('')

  const estiloCampo: React.CSSProperties = {
    width: '100%',
    boxSizing: 'border-box',
    padding: 13,
    border: '1px solid #cbd5e1',
    borderRadius: 8,
    marginTop: 7,
    marginBottom: 18,
    background: '#fff',
    color: '#243b53',
  }

  const botao: React.CSSProperties = {
    padding: '12px 18px',
    background: '#1765b5',
    color: '#fff',
    border: 0,
    borderRadius: 8,
    fontWeight: 700,
    cursor: 'pointer',
  }

  async function carregarFotos() {
    setCarregando(true)

    const { data, error } = await supabase
      .from('fotos_galeria')
      .select('*')
      .order('ordem', { ascending: true })

    if (error) {
      console.error('Erro ao carregar fotos:', error.message)
      setMensagem('Não foi possível carregar as fotos.')
    } else {
      setFotos((data || []) as Foto[])
    }

    setCarregando(false)
  }

  useEffect(() => {
    carregarFotos()
  }, [])

  async function enviarFoto(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!arquivo) {
      setMensagem('Selecione uma imagem primeiro.')
      return
    }

    if (!arquivo.type.startsWith('image/')) {
      setMensagem('Selecione um arquivo de imagem válido.')
      return
    }

    if (arquivo.size > 5 * 1024 * 1024) {
      setMensagem('A imagem deve ter no máximo 5 MB.')
      return
    }

    setEnviando(true)
    setMensagem('')

    const extensao = arquivo.name.split('.').pop() || 'jpg'
    const nomeArquivo = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extensao}`
    const caminho = `galeria/${nomeArquivo}`

    const { error: erroUpload } = await supabase.storage
      .from(BUCKET_FOTOS)
      .upload(caminho, arquivo, {
        cacheControl: '3600',
        upsert: false,
      })

    if (erroUpload) {
      console.error('Erro no envio da imagem:', erroUpload.message)
      setMensagem(`Falha no envio: ${erroUpload.message}`)
      setEnviando(false)
      return
    }

    const { data: urlData } = supabase.storage
      .from(BUCKET_FOTOS)
      .getPublicUrl(caminho)

    const { error: erroBanco } = await supabase
      .from('fotos_galeria')
      .insert({
        titulo: titulo.trim(),
        legenda: legenda.trim(),
        url_imagem: urlData.publicUrl,
        ordem: Number(ordem) || 1,
        ativo: true,
      })

    if (erroBanco) {
      console.error('Erro ao salvar foto:', erroBanco.message)
      setMensagem('A imagem foi enviada, mas não foi possível cadastrá-la na galeria.')
      setEnviando(false)
      return
    }

    setMensagem('Foto adicionada com sucesso!')
    setArquivo(null)
    setTitulo('')
    setLegenda('')
    setOrdem('1')

    const campoArquivo = document.getElementById('arquivo-galeria') as HTMLInputElement | null
    if (campoArquivo) campoArquivo.value = ''

    await carregarFotos()
    setEnviando(false)
  }

  async function alterarStatus(foto: Foto) {
    const { error } = await supabase
      .from('fotos_galeria')
      .update({ ativo: !foto.ativo })
      .eq('id', foto.id)

    if (error) {
      setMensagem('Não foi possível alterar a situação da foto.')
      return
    }

    await carregarFotos()
  }

  async function excluirFoto(foto: Foto) {
    const confirmar = window.confirm(
      `Deseja realmente excluir a foto "${foto.titulo}"?`
    )

    if (!confirmar) return

    const marcador = `/object/public/${BUCKET_FOTOS}/`
    const caminho = foto.url_imagem.split(marcador)[1]

    if (caminho) {
      const { error: erroArquivo } = await supabase.storage
        .from(BUCKET_FOTOS)
        .remove([decodeURIComponent(caminho)])

      if (erroArquivo) {
        console.error('Erro ao remover arquivo:', erroArquivo.message)
        setMensagem('Não foi possível remover o arquivo da galeria.')
        return
      }
    }

    const { error: erroBanco } = await supabase
      .from('fotos_galeria')
      .delete()
      .eq('id', foto.id)

    if (erroBanco) {
      console.error('Erro ao excluir foto do banco:', erroBanco.message)
      setMensagem('O arquivo foi removido, mas não foi possível excluir o cadastro.')
      return
    }

    setMensagem('Foto excluída com sucesso!')
    await carregarFotos()
  }

  return (
    <section style={{
      marginTop: 25,
      padding: 30,
      background: '#fff',
      borderRadius: 14,
      width: '100%',
      boxSizing: 'border-box',
    }}>
      <h2 style={{ color: '#123c70', marginTop: 0 }}>
        📷 Gerenciar fotos da galeria
      </h2>

      <p style={{ color: '#718096', lineHeight: 1.7 }}>
        Envie fotos da van e do transporte. As imagens ativas poderão
        aparecer na galeria do site público.
      </p>

      <form onSubmit={enviarFoto}>
        <label style={{ fontWeight: 700 }}>Título da foto</label>
        <input
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Ex.: Nossa van"
          style={estiloCampo}
          required
        />

        <label style={{ fontWeight: 700 }}>Legenda (opcional)</label>
        <textarea
          value={legenda}
          onChange={(e) => setLegenda(e.target.value)}
          placeholder="Escreva uma breve descrição."
          style={{ ...estiloCampo, minHeight: 80 }}
        />

        <label style={{ fontWeight: 700 }}>Selecionar imagem (máximo 5 MB)</label>
        <input
          id="arquivo-galeria"
          type="file"
          accept="image/*"
          onChange={(e) => setArquivo(e.target.files?.[0] || null)}
          style={estiloCampo}
          required
        />

        <label style={{ fontWeight: 700 }}>Ordem de exibição</label>
        <input
          type="number"
          min="1"
          value={ordem}
          onChange={(e) => setOrdem(e.target.value)}
          style={estiloCampo}
        />

        {mensagem && (
          <p style={{
            color: mensagem.includes('sucesso') ? '#16834a' : '#c0392b',
            fontWeight: 600,
          }}>
            {mensagem}
          </p>
        )}

        <button type="submit" disabled={enviando} style={{
          ...botao,
          width: '100%',
          padding: 16,
        }}>
          {enviando ? 'Enviando imagem...' : '📤 Enviar foto'}
        </button>
      </form>

      <hr style={{ border: 0, borderTop: '1px solid #e2e8f0', margin: '30px 0' }} />

      <h3 style={{ color: '#174b80' }}>Fotos cadastradas</h3>

      {carregando ? (
        <p>Carregando fotos...</p>
      ) : fotos.length === 0 ? (
        <p style={{ color: '#718096' }}>
          Nenhuma foto cadastrada ainda.
        </p>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(210px, 100%), 1fr))',
          gap: 18,
        }}>
          {fotos.map((foto) => (
            <div key={foto.id} style={{
              border: '1px solid #dbe5f0',
              borderRadius: 10,
              padding: 12,
              minWidth: 0,
              opacity: foto.ativo ? 1 : 0.65,
            }}>
              <div style={{
                width: '100%',
                height: 240,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#f1f5f9',
                borderRadius: 8,
                padding: 8,
                boxSizing: 'border-box',
                overflow: 'hidden',
              }}>
                <img
                  src={foto.url_imagem}
                  alt={foto.titulo}
                  loading="lazy"
                  style={{
                    display: 'block',
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    objectPosition: 'center',
                  }}
                />
              </div>

              <h4 style={{ color: '#174b80', marginBottom: 5 }}>
                {foto.titulo}
              </h4>

              <p style={{ color: '#64748b', fontSize: 13 }}>
                {foto.legenda}
              </p>

              <p style={{ fontSize: 12, fontWeight: 700 }}>
                {foto.ativo ? 'Ativa' : 'Inativa'}
              </p>

              <button
                type="button"
                onClick={() => alterarStatus(foto)}
                style={{ ...botao, width: '100%', marginBottom: 8 }}
              >
                {foto.ativo ? 'Desativar' : 'Ativar'}
              </button>

              <button
                type="button"
                onClick={() => excluirFoto(foto)}
                style={{
                  width: '100%',
                  padding: 11,
                  background: '#fff0f0',
                  color: '#b42318',
                  border: 0,
                  borderRadius: 8,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                🗑️ Excluir foto
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
