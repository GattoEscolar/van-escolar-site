
import { useEffect, useRef, useState } from 'react'
import './App.css'
import { supabase } from './supabase'
import FotosAdmin from './FotosAdmin'

type ConfigSite = {
  id: number
  nome_servico: string
  slogan: string
  whatsapp: string
  telefone: string
  instagram: string
  mensagem_aviso: string
  ativo_aviso: boolean
  preco_base: string
}

type Rota = {
  id: string
  destino: string
  categoria: string
  turno: string
  bairros: string
  valor_mensal: number
  status_vagas: string
  ativo: boolean
  ordem: number
}

type Foto = {
  id: string
  titulo: string
  legenda: string
  url_imagem: string
  ordem: number
  ativo: boolean
}

type DadosContrato = {
  id: number
  empresa_razao: string
  empresa_cnpj_cpf: string
  empresa_endereco: string
  van_modelo_placa: string
  alvara_numero: string
  cidade_foro: string
}

type ContratoHistorico = {
  id: string | number
  tipo_contrato: string
  responsavel_nome: string
  responsavel_cpf: string
  responsavel_rg: string
  responsavel_telefone: string
  endereco_embarque: string
  aluno_nome: string
  escola_faculdade: string
  turno: string
  valor_mensal: number
  dia_vencimento: number
  data_inicio: string
  observacoes: string
  status: string
  texto_contrato: string | null
  created_at: string
}

type FormularioRota = {
  destino: string
  categoria: string
  turno: string
  bairros: string
  valor_mensal: string
  status_vagas: string
  ordem: string
}

type FormularioContrato = {
  tipo_contrato: string
  responsavel_nome: string
  responsavel_cpf: string
  responsavel_rg: string
  responsavel_telefone: string
  endereco_embarque: string
  aluno_nome: string
  escola_faculdade: string
  turno: string
  valor_mensal: string
  dia_vencimento: string
  data_inicio: string
  prazo_aviso_rescisao: string
  observacoes: string
}

const configuracaoInicial: ConfigSite = {
  id: 1,
  nome_servico: 'Transporte Escolar Gatto',
  slogan: 'Segurança em cada caminho',
  whatsapp: '5549999999999',
  telefone: '(49) 99999-9999',
  instagram: '',
  mensagem_aviso: 'Vagas abertas para o próximo período letivo! Garanta seu lugar.',
  ativo_aviso: true,
  preco_base: 'A partir de R$ 280/mês',
}

const dadosContratoIniciais: DadosContrato = {
  id: 1,
  empresa_razao: '',
  empresa_cnpj_cpf: '',
  empresa_endereco: '',
  van_modelo_placa: '',
  alvara_numero: '',
  cidade_foro: '',
}

const formularioInicial: FormularioRota = {
  destino: '',
  categoria: 'Escolar',
  turno: 'Manhã',
  bairros: '',
  valor_mensal: '',
  status_vagas: 'Vagas abertas',
  ordem: '1',
}

const contratoInicial: FormularioContrato = {
  tipo_contrato: 'Escolar',
  responsavel_nome: '',
  responsavel_cpf: '',
  responsavel_rg: '',
  responsavel_telefone: '',
  endereco_embarque: '',
  aluno_nome: '',
  escola_faculdade: '',
  turno: 'Manhã',
  valor_mensal: '',
  dia_vencimento: '10',
  data_inicio: new Date().toISOString().slice(0, 10),
  prazo_aviso_rescisao: '30',
  observacoes: '',
}

function App() {
  const [pagina, setPagina] = useState(window.location.hash)
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [administrador, setAdministrador] = useState(false)
  const [mensagem, setMensagem] = useState('')

  const [totalAcessos, setTotalAcessos] = useState<number | null>(null)
  const contadorRegistrado = useRef(false)

  const [config, setConfig] = useState<ConfigSite>(configuracaoInicial)
  const [carregandoConfig, setCarregandoConfig] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [mensagemPainel, setMensagemPainel] = useState('')

  const [dadosContrato, setDadosContrato] = useState<DadosContrato>(dadosContratoIniciais)
  const [carregandoDadosContrato, setCarregandoDadosContrato] = useState(true)
  const [salvandoDadosContrato, setSalvandoDadosContrato] = useState(false)
  const [mensagemDadosContrato, setMensagemDadosContrato] = useState('')

  const [modeloContrato, setModeloContrato] = useState('')
  const [carregandoModeloContrato, setCarregandoModeloContrato] = useState(true)
  const [salvandoModeloContrato, setSalvandoModeloContrato] = useState(false)
  const [mensagemModeloContrato, setMensagemModeloContrato] = useState('')

  const [contratoForm, setContratoForm] = useState<FormularioContrato>(contratoInicial)
  const [salvandoContrato, setSalvandoContrato] = useState(false)
  const [mensagemGerador, setMensagemGerador] = useState('')
  const [contratoGerado, setContratoGerado] = useState('')

  const [historicoContratos, setHistoricoContratos] = useState<ContratoHistorico[]>([])
  const [carregandoHistorico, setCarregandoHistorico] = useState(false)
  const [mensagemHistorico, setMensagemHistorico] = useState('')

  const [rotas, setRotas] = useState<Rota[]>([])
  const [carregandoRotas, setCarregandoRotas] = useState(true)
  const [rotaForm, setRotaForm] = useState<FormularioRota>(formularioInicial)
  const [editandoRota, setEditandoRota] = useState<string | null>(null)
  const [salvandoRota, setSalvandoRota] = useState(false)
  const [mensagemRota, setMensagemRota] = useState('')

  const [fotos, setFotos] = useState<Foto[]>([])
  const [carregandoFotos, setCarregandoFotos] = useState(true)

  const campoEstilo: React.CSSProperties = {
    width: '100%',
    padding: 13,
    border: '1px solid #cbd5e1',
    borderRadius: 8,
    marginTop: 7,
    marginBottom: 18,
    color: '#243b53',
    background: '#fff',
  }

  const botaoAzul: React.CSSProperties = {
    padding: '13px 20px',
    background: '#1765b5',
    color: '#fff',
    border: 0,
    borderRadius: 8,
    fontWeight: 700,
    cursor: 'pointer',
  }

  async function carregarConfiguracao() {
    setCarregandoConfig(true)
    const { data, error } = await supabase
      .from('config_site').select('*').eq('id', 1).maybeSingle()

    if (error) {
      console.error('Erro ao carregar configurações:', error.message)
    } else if (data) {
      setConfig(data as ConfigSite)
    }
    setCarregandoConfig(false)
  }

  async function carregarDadosContrato() {
    setCarregandoDadosContrato(true)
    const { data, error } = await supabase
      .from('dados_contrato').select('*').eq('id', 1).maybeSingle()

    if (error) {
      console.error('Erro ao carregar dados da empresa:', error.message)
      setMensagemDadosContrato('Não foi possível carregar os dados da empresa.')
    } else if (data) {
      setDadosContrato({
        id: data.id,
        empresa_razao: data.empresa_razao || '',
        empresa_cnpj_cpf: data.empresa_cnpj_cpf || '',
        empresa_endereco: data.empresa_endereco || '',
        van_modelo_placa: data.van_modelo_placa || '',
        alvara_numero: data.alvara_numero || '',
        cidade_foro: data.cidade_foro || '',
      })
    }
    setCarregandoDadosContrato(false)
  }

  async function carregarModeloContrato() {
    setCarregandoModeloContrato(true)
    setMensagemModeloContrato('')
    const { data, error } = await supabase
      .from('modelo_contrato').select('id, texto_modelo').eq('id', 1).maybeSingle()

    if (error) {
      console.error('Erro ao carregar modelo:', error.message)
      setMensagemModeloContrato('Não foi possível carregar o modelo do contrato.')
    } else if (data) {
      setModeloContrato(data.texto_modelo || '')
    } else {
      setMensagemModeloContrato('O modelo padrão não foi encontrado no banco de dados.')
    }
    setCarregandoModeloContrato(false)
  }

  async function carregarHistoricoContratos() {
    setCarregandoHistorico(true)
    setMensagemHistorico('')

    const { data, error } = await supabase
      .from('contratos')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Erro ao carregar histórico:', error.message)
      setMensagemHistorico('Não foi possível carregar o histórico. Verifique as permissões da tabela.')
    } else {
      setHistoricoContratos((data || []) as ContratoHistorico[])
    }

    setCarregandoHistorico(false)
  }

  async function salvarModeloContrato(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSalvandoModeloContrato(true)
    setMensagemModeloContrato('')

    if (!modeloContrato.trim()) {
      setMensagemModeloContrato('O texto do contrato não pode ficar vazio.')
      setSalvandoModeloContrato(false)
      return
    }

    const { error } = await supabase
      .from('modelo_contrato')
      .update({
        texto_modelo: modeloContrato,
        updated_at: new Date().toISOString(),
      }).eq('id', 1)

    if (error) {
      console.error('Erro ao salvar modelo:', error.message)
      setMensagemModeloContrato('Não foi possível salvar o modelo. Tente novamente.')
    } else {
      setMensagemModeloContrato('Modelo de contrato salvo com sucesso!')
    }
    setSalvandoModeloContrato(false)
  }

  async function salvarDadosContrato(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSalvandoDadosContrato(true)
    setMensagemDadosContrato('')

    const { error } = await supabase
      .from('dados_contrato')
      .update({
        empresa_razao: dadosContrato.empresa_razao.trim(),
        empresa_cnpj_cpf: dadosContrato.empresa_cnpj_cpf.trim(),
        empresa_endereco: dadosContrato.empresa_endereco.trim(),
        van_modelo_placa: dadosContrato.van_modelo_placa.trim(),
        alvara_numero: dadosContrato.alvara_numero.trim(),
        cidade_foro: dadosContrato.cidade_foro.trim(),
        updated_at: new Date().toISOString(),
      }).eq('id', 1)

    if (error) {
      console.error('Erro ao salvar dados:', error.message)
      setMensagemDadosContrato('Não foi possível salvar os dados. Tente novamente.')
    } else {
      setMensagemDadosContrato('Dados da empresa salvos com sucesso!')
    }
    setSalvandoDadosContrato(false)
  }

  async function carregarRotas(somenteAtivas = false) {
    setCarregandoRotas(true)
    let consulta = supabase.from('rotas').select('*').order('ordem', { ascending: true })
    if (somenteAtivas) consulta = consulta.eq('ativo', true)
    const { data, error } = await consulta

    if (error) {
      console.error('Erro ao carregar rotas:', error.message)
    } else {
      setRotas((data || []) as Rota[])
    }
    setCarregandoRotas(false)
  }

  async function carregarFotosPublicas() {
    setCarregandoFotos(true)
    const { data, error } = await supabase
      .from('fotos_galeria').select('*').eq('ativo', true).order('ordem', { ascending: true })

    if (error) {
      console.error('Erro ao carregar galeria:', error.message)
    } else {
      setFotos((data || []) as Foto[])
    }
    setCarregandoFotos(false)
  }

  async function salvarConfiguracao(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSalvando(true)
    setMensagemPainel('')

    const { error } = await supabase
      .from('config_site')
      .update({
        nome_servico: config.nome_servico,
        slogan: config.slogan,
        whatsapp: config.whatsapp,
        telefone: config.telefone,
        instagram: config.instagram,
        mensagem_aviso: config.mensagem_aviso,
        ativo_aviso: config.ativo_aviso,
        preco_base: config.preco_base,
        updated_at: new Date().toISOString(),
      }).eq('id', 1)

    if (error) {
      setMensagemPainel('Não foi possível salvar. Tente novamente.')
      console.error('Erro ao salvar:', error.message)
    } else {
      setMensagemPainel('Informações atualizadas com sucesso!')
    }
    setSalvando(false)
  }

  async function salvarRota(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSalvandoRota(true)
    setMensagemRota('')

    const dadosRota = {
      destino: rotaForm.destino.trim(),
      categoria: rotaForm.categoria,
      turno: rotaForm.turno,
      bairros: rotaForm.bairros.trim(),
      valor_mensal: Number(rotaForm.valor_mensal),
      status_vagas: rotaForm.status_vagas,
      ordem: Number(rotaForm.ordem) || 1,
      ativo: true,
    }

    if (!dadosRota.destino || !dadosRota.bairros || !dadosRota.valor_mensal) {
      setMensagemRota('Preencha o destino, os bairros e o valor mensal.')
      setSalvandoRota(false)
      return
    }

    let error
    if (editandoRota) {
      const resultado = await supabase.from('rotas').update(dadosRota).eq('id', editandoRota)
      error = resultado.error
    } else {
      const resultado = await supabase.from('rotas').insert(dadosRota)
      error = resultado.error
    }

    if (error) {
      console.error('Erro ao salvar rota:', error.message)
      setMensagemRota('Não foi possível salvar a rota. Tente novamente.')
    } else {
      setMensagemRota(editandoRota ? 'Rota atualizada com sucesso!' : 'Nova rota cadastrada com sucesso!')
      setRotaForm(formularioInicial)
      setEditandoRota(null)
      await carregarRotas(false)
    }
    setSalvandoRota(false)
  }

  function editarRota(rota: Rota) {
    setEditandoRota(rota.id)
    setRotaForm({
      destino: rota.destino,
      categoria: rota.categoria,
      turno: rota.turno,
      bairros: rota.bairros,
      valor_mensal: String(rota.valor_mensal),
      status_vagas: rota.status_vagas,
      ordem: String(rota.ordem),
    })
    setMensagemRota('')
    document.getElementById('formulario-rotas')?.scrollIntoView({ behavior: 'smooth' })
  }

  function cancelarEdicaoRota() {
    setEditandoRota(null)
    setRotaForm(formularioInicial)
    setMensagemRota('')
  }

  async function excluirRota(id: string) {
    if (!window.confirm('Tem certeza de que deseja excluir esta rota?')) return
    const { error } = await supabase.from('rotas').delete().eq('id', id)

    if (error) {
      console.error('Erro ao excluir rota:', error.message)
      setMensagemRota('Não foi possível excluir a rota.')
    } else {
      setMensagemRota('Rota excluída com sucesso!')
      if (editandoRota === id) cancelarEdicaoRota()
      await carregarRotas(false)
    }
  }

  async function alterarStatusRota(rota: Rota) {
    const { error } = await supabase.from('rotas').update({ ativo: !rota.ativo }).eq('id', rota.id)
    if (error) {
      setMensagemRota('Não foi possível alterar a situação da rota.')
      console.error(error.message)
    } else {
      await carregarRotas(false)
    }
  }

  async function verificarAdministrador(userId: string) {
    const { data, error } = await supabase
      .from('admin_users').select('user_id').eq('user_id', userId).maybeSingle()

    if (error || !data) {
      setAdministrador(false)
      return false
    }
    setAdministrador(true)
    return true
  }

  function formatarData(data: string) {
    if (!data) return ''
    const [ano, mes, dia] = data.split('-')
    return `${dia}/${mes}/${ano}`
  }

  function formatarDataHora(data: string) {
    if (!data) return 'Data não disponível'
    return new Date(data).toLocaleString('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    })
  }

  function gerarTextoContrato() {
    const valor = Number(contratoForm.valor_mensal || 0).toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

    const campos: Record<string, string> = {
      empresa_razao: dadosContrato.empresa_razao,
      empresa_cnpj_cpf: dadosContrato.empresa_cnpj_cpf,
      empresa_endereco: dadosContrato.empresa_endereco,
      van_modelo_placa: dadosContrato.van_modelo_placa,
      alvara_numero: dadosContrato.alvara_numero,
      cidade_foro: dadosContrato.cidade_foro,
      responsavel_nome: contratoForm.responsavel_nome,
      responsavel_cpf: contratoForm.responsavel_cpf,
      responsavel_rg: contratoForm.responsavel_rg,
      responsavel_telefone: contratoForm.responsavel_telefone,
      endereco_embarque: contratoForm.endereco_embarque,
      aluno_nome: contratoForm.aluno_nome,
      escola_faculdade: contratoForm.escola_faculdade,
      tipo_contrato: contratoForm.tipo_contrato,
      turno: contratoForm.turno,
      valor_mensal: valor,
      dia_vencimento: contratoForm.dia_vencimento,
      data_inicio: formatarData(contratoForm.data_inicio),
      prazo_aviso_rescisao: contratoForm.prazo_aviso_rescisao || '30',
    }

    return modeloContrato.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (marcador, campo) => {
      return campos[campo] !== undefined ? campos[campo] : marcador
    })
  }

  async function gerarContrato(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSalvandoContrato(true)
    setMensagemGerador('')
    setContratoGerado('')

    if (!modeloContrato.trim()) {
      setMensagemGerador('O modelo do contrato não está disponível. Verifique a seção do modelo padrão.')
      setSalvandoContrato(false)
      return
    }

    if (!dadosContrato.empresa_razao || !dadosContrato.empresa_cnpj_cpf) {
      setMensagemGerador('Antes de gerar, preencha e salve pelo menos o nome e o CPF/CNPJ da empresa.')
      setSalvandoContrato(false)
      return
    }

    const valor = Number(contratoForm.valor_mensal)
    const vencimento = Number(contratoForm.dia_vencimento)

    if (!valor || valor <= 0 || vencimento < 1 || vencimento > 31) {
      setMensagemGerador('Confira o valor mensal e o dia de vencimento.')
      setSalvandoContrato(false)
      return
    }

    const textoFinal = gerarTextoContrato()

    const { error } = await supabase.from('contratos').insert({
      tipo_contrato: contratoForm.tipo_contrato,
      responsavel_nome: contratoForm.responsavel_nome.trim(),
      responsavel_cpf: contratoForm.responsavel_cpf.trim(),
      responsavel_rg: contratoForm.responsavel_rg.trim(),
      responsavel_telefone: contratoForm.responsavel_telefone.trim(),
      endereco_embarque: contratoForm.endereco_embarque.trim(),
      aluno_nome: contratoForm.aluno_nome.trim(),
      escola_faculdade: contratoForm.escola_faculdade.trim(),
      turno: contratoForm.turno,
      valor_mensal: valor,
      dia_vencimento: vencimento,
      data_inicio: contratoForm.data_inicio,
      observacoes: contratoForm.observacoes.trim(),
      texto_contrato: textoFinal,
      status: 'Gerado',
    })

    if (error) {
      console.error('Erro ao registrar contrato:', error.message)
      setMensagemGerador('O contrato não foi registrado. Verifique a conexão e as permissões da tabela contratos.')
    } else {
      setContratoGerado(textoFinal)
      setMensagemGerador('Contrato gerado e registrado com sucesso! Você já pode visualizar e imprimir.')
      await carregarHistoricoContratos()
    }

    setSalvandoContrato(false)
  }

  function visualizarContratoHistorico(contrato: ContratoHistorico) {
    if (!contrato.texto_contrato) {
      setMensagemHistorico('Este contrato é antigo e não possui o texto salvo para visualização ou reimpressão.')
      return
    }

    setContratoGerado(contrato.texto_contrato)
    setMensagemGerador(`Contrato de ${contrato.aluno_nome} carregado do histórico.`)
    document.getElementById('gerador-contrato')?.scrollIntoView({ behavior: 'smooth' })
  }

  function imprimirContrato() {
    if (!contratoGerado) {
      setMensagemGerador('Gere ou selecione um contrato do histórico antes de imprimir.')
      return
    }

    const textoSeguro = contratoGerado
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')

    const html = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Contrato de transporte</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            color: #111;
            max-width: 800px;
            margin: 35px auto;
            padding: 20px;
            font-size: 12pt;
            line-height: 1.65;
          }
          pre {
            font-family: Arial, sans-serif;
            white-space: pre-wrap;
            overflow-wrap: break-word;
            line-height: 1.65;
          }
          @page {
            size: A4;
            margin: 2cm;
          }
          @media print {
            body {
              margin: 0;
              padding: 0;
            }
          }
        </style>
      </head>
      <body>
        <pre>${textoSeguro}</pre>
        <script>
          window.addEventListener('load', function() {
            setTimeout(function() {
              window.print();
            }, 500);
          });
        </script>
      </body>
      </html>
    `

    const arquivo = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(arquivo)
    const janela = window.open(url, '_blank')

    if (!janela) {
      URL.revokeObjectURL(url)
      setMensagemGerador(
        'O navegador bloqueou a janela. Permita pop-ups para este site e tente novamente.'
      )
      return
    }

    janela.focus()
    setMensagemGerador('Documento aberto. Escolha Imprimir ou Salvar como PDF.')

    janela.addEventListener('afterprint', () => {
      URL.revokeObjectURL(url)
    }, { once: true })

    window.setTimeout(() => {
      URL.revokeObjectURL(url)
    }, 60000)
  }

  useEffect(() => {
    const atualizarPagina = () => setPagina(window.location.hash)
    window.addEventListener('hashchange', atualizarPagina)

    async function iniciar() {
      await carregarConfiguracao()
      await carregarRotas(true)
      await carregarFotosPublicas()
      const { data } = await supabase.auth.getSession()
      if (data.session) await verificarAdministrador(data.session.user.id)
    }

    iniciar()
    return () => window.removeEventListener('hashchange', atualizarPagina)
  }, [])

  useEffect(() => {
    if (pagina === '#admin' || contadorRegistrado.current) return

    contadorRegistrado.current = true

    async function registrarAcesso() {
      const { data, error } = await supabase.rpc('registrar_acesso')

      if (error) {
        console.error('Erro ao registrar visita:', error.message)
        return
      }

      if (data !== null && data !== undefined) {
        setTotalAcessos(Number(data))
      }
    }

    registrarAcesso()
  }, [pagina])

  useEffect(() => {
    if (pagina === '#admin' && administrador) {
      carregarConfiguracao()
      carregarRotas(false)
      carregarDadosContrato()
      carregarModeloContrato()
      carregarHistoricoContratos()
    }
  }, [pagina, administrador])

  async function fazerLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setCarregando(true)
    setMensagem('')

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: senha,
    })

    if (error || !data.user) {
      setMensagem('E-mail ou senha incorretos.')
      setCarregando(false)
      return
    }

    const autorizado = await verificarAdministrador(data.user.id)
    if (!autorizado) {
      await supabase.auth.signOut()
      setMensagem('Este usuário não possui autorização de administrador.')
      setCarregando(false)
      return
    }

    setSenha('')
    setMensagem('')
    setCarregando(false)
  }

  async function sair() {
    await supabase.auth.signOut()
    setAdministrador(false)
    setEmail('')
    setSenha('')
    window.location.hash = ''
    setPagina('')
  }

  if (pagina === '#admin') {
    if (!administrador) {
      return (
        <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f1f6fc', padding: 20 }}>
          <div style={{ width: '100%', maxWidth: 420, background: '#fff', padding: 35, borderRadius: 18, boxShadow: '0 10px 40px #173b6215' }}>
            <div style={{ textAlign: 'center', marginBottom: 28 }}>
              <img src="/gatto-transporte.png" alt="Transporte Escolar Gatto" style={{ width: 100, height: 100, objectFit: 'contain' }} />
              <h1 style={{ color: '#123c70', marginBottom: 8 }}>Área administrativa</h1>
              <p style={{ color: '#718096' }}>Entre com seu e-mail e senha de administrador.</p>
            </div>
            <form onSubmit={fazerLogin}>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>E-mail</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Seu e-mail" required style={campoEstilo} />
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>Senha</label>
              <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Sua senha" required style={campoEstilo} />
              {mensagem && <p style={{ color: '#c0392b', fontSize: 13 }}>{mensagem}</p>}
              <button type="submit" disabled={carregando} style={{ ...botaoAzul, width: '100%' }}>
                {carregando ? 'Verificando...' : 'Entrar no painel'}
              </button>
            </form>
            <p style={{ textAlign: 'center', marginTop: 22 }}>
              <a href="#" style={{ color: '#1765b5' }}>← Voltar ao site</a>
            </p>
          </div>
        </div>
      )
    }

    return (
      <div style={{ minHeight: '100vh', background: '#f1f6fc', padding: 25 }}>
        <div style={{ maxWidth: 1000, margin: 'auto' }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 15, background: '#fff', padding: 22, borderRadius: 14 }}>
            <div>
              <h1 style={{ color: '#123c70', margin: 0 }}>Transporte Escolar Gatto — Painel administrativo</h1>
              <p style={{ color: '#718096', marginBottom: 0 }}>Gerencie as informações do transporte.</p>
            </div>
            <button onClick={sair} style={{ padding: '12px 20px', background: '#eaf2fb', color: '#174b80', border: 0, borderRadius: 8, cursor: 'pointer', fontWeight: 700 }}>Sair</button>
          </header>

          <div style={{ marginTop: 25, padding: 30, background: '#fff', borderRadius: 14 }}>
            <h2 style={{ color: '#123c70', marginTop: 0 }}>Informações do site</h2>
            <p style={{ color: '#718096', lineHeight: 1.7 }}>Altere os dados abaixo. Depois de salvar, as informações serão utilizadas automaticamente no site público.</p>
            {carregandoConfig ? <p>Carregando informações...</p> : (
              <form onSubmit={salvarConfiguracao}>
                <label style={{ fontWeight: 700 }}>Nome do serviço</label>
                <input type="text" value={config.nome_servico} onChange={(e) => setConfig({ ...config, nome_servico: e.target.value })} style={campoEstilo} required />
                <label style={{ fontWeight: 700 }}>Slogan</label>
                <input type="text" value={config.slogan || ''} onChange={(e) => setConfig({ ...config, slogan: e.target.value })} style={campoEstilo} />
                <label style={{ fontWeight: 700 }}>WhatsApp (com código do país e DDD)</label>
                <input type="text" value={config.whatsapp} onChange={(e) => setConfig({ ...config, whatsapp: e.target.value })} style={campoEstilo} required />
                <label style={{ fontWeight: 700 }}>Telefone</label>
                <input type="text" value={config.telefone || ''} onChange={(e) => setConfig({ ...config, telefone: e.target.value })} style={campoEstilo} />
                <label style={{ fontWeight: 700 }}>Instagram</label>
                <input type="text" value={config.instagram || ''} onChange={(e) => setConfig({ ...config, instagram: e.target.value })} style={campoEstilo} placeholder="@nomedoservico" />
                <label style={{ fontWeight: 700 }}>Preço inicial</label>
                <input type="text" value={config.preco_base || ''} onChange={(e) => setConfig({ ...config, preco_base: e.target.value })} style={campoEstilo} />
                <label style={{ fontWeight: 700 }}>Mensagem de aviso</label>
                <textarea value={config.mensagem_aviso || ''} onChange={(e) => setConfig({ ...config, mensagem_aviso: e.target.value })} style={{ ...campoEstilo, minHeight: 90, resize: 'vertical' }} />
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22, color: '#174b80', fontWeight: 600 }}>
                  <input type="checkbox" checked={config.ativo_aviso} onChange={(e) => setConfig({ ...config, ativo_aviso: e.target.checked })} />
                  Exibir mensagem de aviso no site
                </label>
                {mensagemPainel && <p style={{ color: mensagemPainel.includes('sucesso') ? '#16834a' : '#c0392b', fontWeight: 600 }}>{mensagemPainel}</p>}
                <button type="submit" disabled={salvando} style={{ ...botaoAzul, width: '100%', padding: 16, fontSize: 16 }}>{salvando ? 'Salvando...' : '💾 Salvar informações do site'}</button>
              </form>
            )}
          </div>

          <div style={{ marginTop: 25, padding: 30, background: '#fff', borderRadius: 14 }}>
            <h2 style={{ color: '#123c70', marginTop: 0 }}>🏢 Dados da empresa e do veículo</h2>
            <p style={{ color: '#718096', lineHeight: 1.7 }}>Cadastre as informações que serão utilizadas automaticamente nos contratos.</p>
            {carregandoDadosContrato ? <p>Carregando dados da empresa...</p> : (
              <form onSubmit={salvarDadosContrato}>
                <label style={{ fontWeight: 700 }}>Razão social ou nome do proprietário</label>
                <input type="text" value={dadosContrato.empresa_razao} onChange={(e) => setDadosContrato({ ...dadosContrato, empresa_razao: e.target.value })} style={campoEstilo} placeholder="Nome completo ou razão social" />
                <label style={{ fontWeight: 700 }}>CNPJ ou CPF</label>
                <input type="text" value={dadosContrato.empresa_cnpj_cpf} onChange={(e) => setDadosContrato({ ...dadosContrato, empresa_cnpj_cpf: e.target.value })} style={campoEstilo} placeholder="Documento da empresa ou do proprietário" />
                <label style={{ fontWeight: 700 }}>Endereço da empresa</label>
                <textarea value={dadosContrato.empresa_endereco} onChange={(e) => setDadosContrato({ ...dadosContrato, empresa_endereco: e.target.value })} style={{ ...campoEstilo, minHeight: 75, resize: 'vertical' }} placeholder="Rua, número, bairro, cidade e estado" />
                <label style={{ fontWeight: 700 }}>Modelo e placa do veículo</label>
                <input type="text" value={dadosContrato.van_modelo_placa} onChange={(e) => setDadosContrato({ ...dadosContrato, van_modelo_placa: e.target.value })} style={campoEstilo} placeholder="Ex.: Mercedes-Benz Sprinter, placa ABC1D23" />
                <label style={{ fontWeight: 700 }}>Número do alvará</label>
                <input type="text" value={dadosContrato.alvara_numero} onChange={(e) => setDadosContrato({ ...dadosContrato, alvara_numero: e.target.value })} style={campoEstilo} placeholder="Número do alvará ou autorização" />
                <label style={{ fontWeight: 700 }}>Cidade do foro</label>
                <input type="text" value={dadosContrato.cidade_foro} onChange={(e) => setDadosContrato({ ...dadosContrato, cidade_foro: e.target.value })} style={campoEstilo} placeholder="Ex.: Xanxerê - SC" />
                {mensagemDadosContrato && <p style={{ color: mensagemDadosContrato.includes('sucesso') ? '#16834a' : '#c0392b', fontWeight: 600 }}>{mensagemDadosContrato}</p>}
                <button type="submit" disabled={salvandoDadosContrato} style={{ ...botaoAzul, width: '100%', padding: 16, fontSize: 16 }}>{salvandoDadosContrato ? 'Salvando dados...' : '💾 Salvar dados da empresa'}</button>
              </form>
            )}
          </div>

          <div style={{ marginTop: 25, padding: 30, background: '#fff', borderRadius: 14 }}>
            <h2 style={{ color: '#123c70', marginTop: 0 }}>📄 Modelo padrão do contrato</h2>
            <p style={{ color: '#718096', lineHeight: 1.7 }}>Este é o modelo utilizado como base para os contratos escolares e universitários. O proprietário pode editar o texto, ajustar cláusulas e salvar uma nova versão.</p>
            <div style={{ background: '#eaf4ff', color: '#174b80', borderRadius: 8, padding: 15, marginBottom: 20, lineHeight: 1.7, fontSize: 14 }}>
              <strong>Campos automáticos do contrato</strong>
              <p style={{ marginBottom: 5 }}>Os campos entre chaves duplas serão preenchidos pelo sistema:</p>
              <code style={{ overflowWrap: 'anywhere' }}>{'{{empresa_razao}}, {{empresa_cnpj_cpf}}, {{empresa_endereco}}, {{van_modelo_placa}}, {{alvara_numero}}, {{cidade_foro}}, {{responsavel_nome}}, {{responsavel_cpf}}, {{responsavel_rg}}, {{responsavel_telefone}}, {{endereco_embarque}}, {{aluno_nome}}, {{escola_faculdade}}, {{tipo_contrato}}, {{turno}}, {{valor_mensal}}, {{dia_vencimento}}, {{data_inicio}}, {{prazo_aviso_rescisao}}'}</code>
            </div>
            {carregandoModeloContrato ? <p>Carregando modelo do contrato...</p> : (
              <form onSubmit={salvarModeloContrato}>
                <label style={{ fontWeight: 700 }}>Texto completo do contrato</label>
                <textarea value={modeloContrato} onChange={(e) => setModeloContrato(e.target.value)} style={{ ...campoEstilo, minHeight: 650, fontFamily: 'Arial, sans-serif', fontSize: 14, lineHeight: 1.7, resize: 'vertical', whiteSpace: 'pre-wrap' }} placeholder="O modelo padrão do contrato será exibido aqui." required />
                {mensagemModeloContrato && <p style={{ color: mensagemModeloContrato.includes('sucesso') ? '#16834a' : '#c0392b', fontWeight: 600, lineHeight: 1.6 }}>{mensagemModeloContrato}</p>}
                <button type="submit" disabled={salvandoModeloContrato || carregandoModeloContrato} style={{ ...botaoAzul, width: '100%', padding: 16, fontSize: 16 }}>{salvandoModeloContrato ? 'Salvando modelo...' : '💾 Salvar modelo do contrato'}</button>
              </form>
            )}
          </div>

          <div id="gerador-contrato" style={{ marginTop: 25, padding: 30, background: '#fff', borderRadius: 14 }}>
            <h2 style={{ color: '#123c70', marginTop: 0 }}>✍️ Gerar novo contrato</h2>
            <p style={{ color: '#718096', lineHeight: 1.7 }}>
              Preencha os dados do responsável e do estudante. O sistema utilizará os dados da empresa e o modelo padrão para montar o documento.
            </p>

            <form onSubmit={gerarContrato}>
              <label style={{ fontWeight: 700 }}>Modalidade do transporte</label>
              <select value={contratoForm.tipo_contrato} onChange={(e) => setContratoForm({ ...contratoForm, tipo_contrato: e.target.value })} style={campoEstilo}>
                <option value="Escolar">Escolar</option>
                <option value="Universitário">Universitário</option>
              </select>

              <h3 style={{ color: '#174b80' }}>Dados do responsável</h3>
              <label style={{ fontWeight: 700 }}>Nome completo</label>
              <input value={contratoForm.responsavel_nome} onChange={(e) => setContratoForm({ ...contratoForm, responsavel_nome: e.target.value })} style={campoEstilo} required />
              <label style={{ fontWeight: 700 }}>CPF</label>
              <input value={contratoForm.responsavel_cpf} onChange={(e) => setContratoForm({ ...contratoForm, responsavel_cpf: e.target.value })} style={campoEstilo} required />
              <label style={{ fontWeight: 700 }}>RG</label>
              <input value={contratoForm.responsavel_rg} onChange={(e) => setContratoForm({ ...contratoForm, responsavel_rg: e.target.value })} style={campoEstilo} />
              <label style={{ fontWeight: 700 }}>Telefone</label>
              <input value={contratoForm.responsavel_telefone} onChange={(e) => setContratoForm({ ...contratoForm, responsavel_telefone: e.target.value })} style={campoEstilo} required />
              <label style={{ fontWeight: 700 }}>Endereço de embarque</label>
              <textarea value={contratoForm.endereco_embarque} onChange={(e) => setContratoForm({ ...contratoForm, endereco_embarque: e.target.value })} style={{ ...campoEstilo, minHeight: 75 }} required />

              <h3 style={{ color: '#174b80' }}>Dados do estudante</h3>
              <label style={{ fontWeight: 700 }}>Nome completo do estudante</label>
              <input value={contratoForm.aluno_nome} onChange={(e) => setContratoForm({ ...contratoForm, aluno_nome: e.target.value })} style={campoEstilo} required />
              <label style={{ fontWeight: 700 }}>Escola ou faculdade</label>
              <input value={contratoForm.escola_faculdade} onChange={(e) => setContratoForm({ ...contratoForm, escola_faculdade: e.target.value })} style={campoEstilo} required />
              <label style={{ fontWeight: 700 }}>Turno</label>
              <select value={contratoForm.turno} onChange={(e) => setContratoForm({ ...contratoForm, turno: e.target.value })} style={campoEstilo}>
                <option>Manhã</option>
                <option>Tarde</option>
                <option>Noite</option>
                <option>Integral</option>
              </select>

              <h3 style={{ color: '#174b80' }}>Condições do contrato</h3>
              <label style={{ fontWeight: 700 }}>Valor mensal (R$)</label>
              <input type="number" min="0.01" step="0.01" value={contratoForm.valor_mensal} onChange={(e) => setContratoForm({ ...contratoForm, valor_mensal: e.target.value })} style={campoEstilo} required />
              <label style={{ fontWeight: 700 }}>Dia do vencimento</label>
              <input type="number" min="1" max="31" value={contratoForm.dia_vencimento} onChange={(e) => setContratoForm({ ...contratoForm, dia_vencimento: e.target.value })} style={campoEstilo} required />
              <label style={{ fontWeight: 700 }}>Data de início do serviço</label>
              <input type="date" value={contratoForm.data_inicio} onChange={(e) => setContratoForm({ ...contratoForm, data_inicio: e.target.value })} style={campoEstilo} required />
              <label style={{ fontWeight: 700 }}>Prazo de aviso para rescisão (dias)</label>
              <input type="number" min="0" value={contratoForm.prazo_aviso_rescisao} onChange={(e) => setContratoForm({ ...contratoForm, prazo_aviso_rescisao: e.target.value })} style={campoEstilo} />
              <label style={{ fontWeight: 700 }}>Observações internas (não aparecem automaticamente no contrato)</label>
              <textarea value={contratoForm.observacoes} onChange={(e) => setContratoForm({ ...contratoForm, observacoes: e.target.value })} style={{ ...campoEstilo, minHeight: 75 }} />

              {mensagemGerador && <p style={{ color: mensagemGerador.includes('sucesso') || mensagemGerador.includes('carregado') ? '#16834a' : '#c0392b', fontWeight: 600, lineHeight: 1.6 }}>{mensagemGerador}</p>}

              <button type="submit" disabled={salvandoContrato || carregandoModeloContrato} style={{ ...botaoAzul, width: '100%', padding: 16, fontSize: 16 }}>
                {salvandoContrato ? 'Gerando contrato...' : '📄 Gerar e registrar contrato'}
              </button>
            </form>

            {contratoGerado && (
              <div style={{ marginTop: 25, border: '1px solid #cbd5e1', borderRadius: 10, padding: 20 }}>
                <h3 style={{ color: '#174b80', marginTop: 0 }}>Contrato selecionado</h3>
                <p style={{ color: '#64748b', lineHeight: 1.6 }}>
                  Confira o documento. Se estiver correto, clique no botão para abrir a impressão e escolher “Salvar como PDF”.
                </p>
                <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'break-word', fontFamily: 'Arial, sans-serif', fontSize: 14, lineHeight: 1.7, color: '#243b53', background: '#f8fafc', padding: 18, borderRadius: 8, maxHeight: 500, overflowY: 'auto' }}>
                  {contratoGerado}
                </pre>
                <button type="button" onClick={imprimirContrato} style={{ ...botaoAzul, width: '100%', padding: 16, fontSize: 16 }}>
                  🖨️ Imprimir ou salvar em PDF
                </button>
                <button type="button" onClick={() => { setContratoGerado(''); setMensagemGerador(''); setContratoForm(contratoInicial) }} style={{ ...botaoAzul, width: '100%', marginTop: 10, background: '#eaf2fb', color: '#174b80' }}>
                  Criar outro contrato
                </button>
              </div>
            )}
          </div>

          <div id="historico-contratos" style={{ marginTop: 25, padding: 30, background: '#fff', borderRadius: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h2 style={{ color: '#123c70', marginTop: 0, marginBottom: 5 }}>📚 Histórico de contratos</h2>
                <p style={{ color: '#718096', lineHeight: 1.6, marginTop: 0 }}>
                  Consulte os contratos registrados e abra novamente os documentos disponíveis.
                </p>
              </div>
              <button type="button" onClick={carregarHistoricoContratos} disabled={carregandoHistorico} style={botaoAzul}>
                {carregandoHistorico ? 'Atualizando...' : '↻ Atualizar histórico'}
              </button>
            </div>

            {mensagemHistorico && (
              <p style={{ color: '#c0392b', fontWeight: 600 }}>{mensagemHistorico}</p>
            )}

            {carregandoHistorico ? (
              <p style={{ color: '#718096' }}>Carregando contratos...</p>
            ) : historicoContratos.length === 0 ? (
              <p style={{ color: '#718096' }}>Nenhum contrato registrado ainda.</p>
            ) : (
              <div style={{ display: 'grid', gap: 14 }}>
                {historicoContratos.map((contrato) => (
                  <div key={contrato.id} style={{ border: '1px solid #dbe5f0', borderRadius: 10, padding: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                      <h3 style={{ color: '#174b80', margin: 0 }}>
                        {contrato.aluno_nome || 'Estudante não informado'}
                      </h3>
                      <span style={{ background: '#e3f7ec', color: '#16834a', padding: '5px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                        {contrato.status || 'Registrado'}
                      </span>
                    </div>

                    <p style={{ color: '#64748b', lineHeight: 1.8, marginBottom: 12 }}>
                      <strong>Responsável:</strong> {contrato.responsavel_nome || 'Não informado'}<br />
                      <strong>Modalidade:</strong> {contrato.tipo_contrato || 'Não informada'}<br />
                      <strong>Instituição:</strong> {contrato.escola_faculdade || 'Não informada'}<br />
                      <strong>Turno:</strong> {contrato.turno || 'Não informado'}<br />
                      <strong>Valor mensal:</strong> {Number(contrato.valor_mensal || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}<br />
                      <strong>Data de início:</strong> {contrato.data_inicio ? formatarData(contrato.data_inicio) : 'Não informada'}<br />
                      <strong>Registrado em:</strong> {formatarDataHora(contrato.created_at)}
                    </p>

                    {contrato.texto_contrato ? (
                      <button
                        type="button"
                        onClick={() => visualizarContratoHistorico(contrato)}
                        style={{ ...botaoAzul, width: '100%' }}
                      >
                        📄 Visualizar e imprimir contrato
                      </button>
                    ) : (
                      <p style={{ color: '#9a6700', background: '#fff8e6', padding: 12, borderRadius: 8, marginBottom: 0, fontSize: 13 }}>
                        Este registro é anterior ao histórico com salvamento do documento. Os dados aparecem aqui, mas o texto completo não está disponível para reimpressão.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div id="formulario-rotas" style={{ marginTop: 25, padding: 30, background: '#fff', borderRadius: 14 }}>
            <h2 style={{ color: '#123c70', marginTop: 0 }}>📍 Gerenciar rotas e horários</h2>
            <p style={{ color: '#718096', lineHeight: 1.7 }}>Cadastre os trajetos oferecidos pelo transporte. As rotas ativas serão exibidas no site público.</p>
            <h3 style={{ color: '#174b80' }}>{editandoRota ? 'Editar rota' : 'Cadastrar nova rota'}</h3>
            <form onSubmit={salvarRota}>
              <label style={{ fontWeight: 700 }}>Destino (escola, faculdade ou cidade)</label>
              <input value={rotaForm.destino} onChange={(e) => setRotaForm({ ...rotaForm, destino: e.target.value })} style={campoEstilo} placeholder="Ex.: Universidade Federal" required />
              <label style={{ fontWeight: 700 }}>Categoria</label>
              <select value={rotaForm.categoria} onChange={(e) => setRotaForm({ ...rotaForm, categoria: e.target.value })} style={campoEstilo}>
                <option value="Escolar">Escolar</option><option value="Universitário">Universitário</option><option value="Outros">Outros</option>
              </select>
              <label style={{ fontWeight: 700 }}>Turno</label>
              <select value={rotaForm.turno} onChange={(e) => setRotaForm({ ...rotaForm, turno: e.target.value })} style={campoEstilo}>
                <option value="Manhã">Manhã</option><option value="Tarde">Tarde</option><option value="Noite">Noite</option><option value="Integral">Integral</option>
              </select>
              <label style={{ fontWeight: 700 }}>Bairros atendidos</label>
              <textarea value={rotaForm.bairros} onChange={(e) => setRotaForm({ ...rotaForm, bairros: e.target.value })} style={{ ...campoEstilo, minHeight: 85, resize: 'vertical' }} placeholder="Ex.: Centro, São Pedro, Bela Vista" required />
              <label style={{ fontWeight: 700 }}>Valor mensal (R$)</label>
              <input type="number" min="0.01" step="0.01" value={rotaForm.valor_mensal} onChange={(e) => setRotaForm({ ...rotaForm, valor_mensal: e.target.value })} style={campoEstilo} placeholder="Ex.: 280" required />
              <label style={{ fontWeight: 700 }}>Disponibilidade de vagas</label>
              <select value={rotaForm.status_vagas} onChange={(e) => setRotaForm({ ...rotaForm, status_vagas: e.target.value })} style={campoEstilo}>
                <option value="Vagas abertas">Vagas abertas</option><option value="Poucas vagas">Poucas vagas</option><option value="Lista de espera">Lista de espera</option><option value="Sem vagas">Sem vagas</option>
              </select>
              <label style={{ fontWeight: 700 }}>Ordem de exibição</label>
              <input type="number" min="1" value={rotaForm.ordem} onChange={(e) => setRotaForm({ ...rotaForm, ordem: e.target.value })} style={campoEstilo} />
              {mensagemRota && <p style={{ color: mensagemRota.includes('sucesso') ? '#16834a' : '#c0392b', fontWeight: 600 }}>{mensagemRota}</p>}
              <button type="submit" disabled={salvandoRota} style={{ ...botaoAzul, width: '100%', padding: 16, fontSize: 16 }}>
                {salvandoRota ? 'Salvando rota...' : editandoRota ? '💾 Atualizar rota' : '➕ Cadastrar rota'}
              </button>
              {editandoRota && <button type="button" onClick={cancelarEdicaoRota} style={{ width: '100%', padding: 13, marginTop: 10, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', color: '#174b80', fontWeight: 700, cursor: 'pointer' }}>Cancelar edição</button>}
            </form>
          </div>

          <div style={{ marginTop: 25, padding: 30, background: '#fff', borderRadius: 14 }}>
            <h2 style={{ color: '#123c70', marginTop: 0 }}>Rotas cadastradas</h2>
            {carregandoRotas ? <p>Carregando rotas...</p> : rotas.length === 0 ? (
              <p style={{ color: '#718096' }}>Nenhuma rota cadastrada ainda. Utilize o formulário acima para adicionar a primeira.</p>
            ) : (
              <div style={{ display: 'grid', gap: 15 }}>
                {rotas.map((rota) => (
                  <div key={rota.id} style={{ border: '1px solid #dbe5f0', borderRadius: 10, padding: 18, opacity: rota.ativo ? 1 : 0.65 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                      <h3 style={{ color: '#174b80', margin: 0 }}>{rota.destino}</h3>
                      <span style={{ background: rota.ativo ? '#e3f7ec' : '#edf0f4', color: rota.ativo ? '#16834a' : '#64748b', padding: '5px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{rota.ativo ? 'Ativa' : 'Inativa'}</span>
                    </div>
                    <p style={{ color: '#64748b', lineHeight: 1.8 }}>
                      <strong>Categoria:</strong> {rota.categoria}<br />
                      <strong>Turno:</strong> {rota.turno}<br />
                      <strong>Bairros:</strong> {rota.bairros}<br />
                      <strong>Valor mensal:</strong> {Number(rota.valor_mensal).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}<br />
                      <strong>Vagas:</strong> {rota.status_vagas}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      <button onClick={() => editarRota(rota)} style={{ ...botaoAzul, padding: '9px 13px' }}>✏️ Editar</button>
                      <button onClick={() => alterarStatusRota(rota)} style={{ padding: '9px 13px', background: '#eaf2fb', color: '#174b80', border: 0, borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}>{rota.ativo ? 'Desativar' : 'Ativar'}</button>
                      <button onClick={() => excluirRota(rota.id)} style={{ padding: '9px 13px', background: '#fff0f0', color: '#b42318', border: 0, borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}>🗑️ Excluir</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <FotosAdmin />
        </div>
      </div>
    )
  }

  const whatsappLimpo = config.whatsapp.replace(/\D/g, '')

  return (
    <div className="site">
      <header className="header">
        <div className="container nav">
          <a href="#inicio" className="logo">
            <img src="/gatto-transporte.png" alt="Transporte Escolar Gatto" className="logo-image" />
            <span>
              <strong>{config.nome_servico}</strong>
              <small>{config.slogan}</small>
            </span>
          </a>
          <nav className="nav-links">
            <a href="#inicio">Início</a><a href="#sobre">Sobre nós</a><a href="#rotas">Rotas e horários</a><a href="#galeria">Galeria</a><a href="#contato">Contato</a>
          </nav>
          <a href="#contato" className="nav-button">Fale conosco →</a>
        </div>
      </header>

      <main>
        {config.ativo_aviso && config.mensagem_aviso && (
          <div style={{ background: '#eaf4ff', color: '#174b80', textAlign: 'center', padding: '12px 20px', fontWeight: 600 }}>{config.mensagem_aviso}</div>
        )}

        <section className="hero" id="inicio">
          <div className="container hero-content">
            <div className="hero-text">
              <span className="eyebrow">TRANSPORTE ESCOLAR E UNIVERSITÁRIO</span>
              <h1>Seu caminho para o futuro começa com <span>segurança.</span></h1>
              <p>Transporte com responsabilidade, pontualidade e conforto para estudantes e famílias que valorizam tranquilidade em todos os trajetos.</p>
              <div className="hero-actions"><a href="#contato" className="button-primary">Solicitar informações →</a><a href="#rotas" className="button-secondary">Conhecer as rotas</a></div>
              <div className="hero-trust">✓ Compromisso com a segurança dos passageiros</div>
            </div>
            <div className="hero-visual">
              <img
                src="/gatto-transporte.png"
                alt="Garfield dando joinha - Transporte Escolar Gatto"
                className="gatto-hero-image"
              />
              <h3>Transporte Escolar Gatto</h3>
              <p>Segurança • Conforto • Pontualidade</p>
              <div className="floating-card"><span>◷</span><div><strong>Pontualidade</strong><small>Respeito ao seu horário</small></div></div>
            </div>
          </div>
        </section>

        <section className="benefits">
          <div className="container benefits-grid">
            <div className="benefit"><span>🛡️</span><div><strong>Segurança</strong><small>Cuidado em cada trajeto</small></div></div>
            <div className="benefit"><span>⏰</span><div><strong>Pontualidade</strong><small>Compromisso com horários</small></div></div>
            <div className="benefit"><span>🤝</span><div><strong>Confiança</strong><small>Atendimento próximo</small></div></div>
            <div className="benefit"><span>🎓</span><div><strong>Estudantes</strong><small>Escolar e universitário</small></div></div>
          </div>
        </section>

        <section className="about section" id="sobre">
          <div className="container about-grid">
            <div><span className="section-label">NOSSO COMPROMISSO</span><h2>Mais que transporte, uma parceria com as famílias.</h2></div>
            <div className="about-text">
              <p>Nosso objetivo é oferecer um serviço de transporte escolar e universitário com responsabilidade, atenção e respeito aos passageiros.</p>
              <p>Queremos que cada estudante tenha tranquilidade para chegar ao seu destino e que cada família tenha confiança em quem realiza esse trajeto.</p>
            </div>
          </div>
        </section>

        <section className="routes section" id="rotas">
          <div className="container">
            <div className="section-heading"><span className="section-label">PLANEJE SEU TRAJETO</span><h2>Rotas e horários</h2><p>Consulte as opções de transporte disponíveis.</p></div>
            {carregandoRotas ? <p style={{ textAlign: 'center' }}>Carregando rotas...</p> : rotas.filter((rota) => rota.ativo).length === 0 ? (
              <div className="route-placeholder"><span>📍</span><h3>Em breve, nossas rotas estarão aqui.</h3><p>As rotas e os turnos disponíveis serão apresentados nesta seção.</p></div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
                {rotas.filter((rota) => rota.ativo).map((rota) => (
                  <div key={rota.id} style={{ background: '#fff', border: '1px solid #dbe5f0', borderRadius: 12, padding: 22, boxShadow: '0 5px 20px #173b620d' }}>
                    <span style={{ color: '#1765b5', fontWeight: 700, fontSize: 12 }}>{rota.categoria.toUpperCase()}</span>
                    <h3 style={{ color: '#123c70', marginBottom: 10 }}>{rota.destino}</h3>
                    <p style={{ color: '#64748b', lineHeight: 1.7 }}>
                      <strong>Turno:</strong> {rota.turno}<br />
                      <strong>Bairros:</strong> {rota.bairros}<br />
                      <strong>Mensalidade:</strong> {Number(rota.valor_mensal).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                    <p style={{ color: rota.status_vagas === 'Sem vagas' ? '#b42318' : '#16834a', fontWeight: 700 }}>{rota.status_vagas}</p>
                    <a href={`https://wa.me/${whatsappLimpo}?text=${encodeURIComponent(`Olá! Gostaria de informações sobre a rota para ${rota.destino}, no turno ${rota.turno}.`)}`} target="_blank" rel="noreferrer" style={{ display: 'block', textAlign: 'center', padding: 12, background: '#1765b5', color: '#fff', borderRadius: 8, textDecoration: 'none', fontWeight: 700 }}>Consultar esta rota</a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="section" id="galeria" style={{ background: '#f1f6fc' }}>
          <div className="container">
            <div className="section-heading"><span className="section-label">CONHEÇA NOSSO TRANSPORTE</span><h2>Nossa galeria</h2><p>Um pouco do nosso veículo e do nosso serviço.</p></div>
            {carregandoFotos ? <p style={{ textAlign: 'center' }}>Carregando fotos...</p> : fotos.length === 0 ? (
              <div className="route-placeholder"><span>📷</span><h3>Em breve, novas fotos por aqui.</h3><p>Estamos preparando nossa galeria de imagens.</p></div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
                {fotos.map((foto) => (
                  <article key={foto.id} style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 5px 20px #173b620d' }}>
                    <img src={foto.url_imagem} alt={foto.titulo} loading="lazy" style={{ width: '100%', height: 230, objectFit: 'contain', display: 'block' }} />
                    <div style={{ padding: 18 }}>
                      <h3 style={{ color: '#123c70', margin: '0 0 8px' }}>{foto.titulo}</h3>
                      {foto.legenda && <p style={{ color: '#64748b', margin: 0, lineHeight: 1.6 }}>{foto.legenda}</p>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="contact section" id="contato">
          <div className="container contact-content">
            <div>
              <span className="section-label">FALE CONOSCO</span>
              <h2>Vamos encontrar o melhor caminho para você?</h2>
              <p>Entre em contato para consultar disponibilidade, rotas e valores.</p>
              {config.preco_base && <p><strong>{config.preco_base}</strong></p>}
              {config.telefone && <p>Telefone: {config.telefone}</p>}
              {config.instagram && <p>Instagram: {config.instagram}</p>}
            </div>
            <a href={`https://wa.me/${whatsappLimpo}`} className="button-light" target="_blank" rel="noreferrer">Conversar pelo WhatsApp →</a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-content">
          <div className="logo footer-logo">
            <img src="/gatto-transporte.png" alt="Transporte Escolar Gatto" className="logo-image" />
            <span>
              <strong>{config.nome_servico}</strong>
              <small>{config.slogan}</small>
            </span>
          </div>

          <p>© {new Date().getFullYear()} {config.nome_servico}. Todos os direitos reservados.</p>

          <p style={{ fontSize: 13, margin: 0 }}>
            👁️ Visitas ao site: {totalAcessos === null ? '...' : totalAcessos.toLocaleString('pt-BR')}
          </p>

          <a href="#admin" style={{ color: 'inherit', fontSize: 12 }}>
            Área administrativa
          </a>
        </div>
      </footer>
    </div>
  )
}

export default App
