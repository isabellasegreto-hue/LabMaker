const express = require('express');
const router = express.Router();
const bd = require('../conexao'); //Importa a conexão com o banco de dados configurada no arquivo conexao.js

//rota para listar categorias
router.get('/listar', async (req, res) => {
    try{
        let mensagem = req.query.mensagem; // onda armazena os erros

        if (!req.session.user || !req.session.user.usuario) { //Verifica se existe um usuário logado na sessão
            mensagem = 'Você precisa estar logado para acessar esta página.'
            return res.redirect(`/usuarios/login?mensagem=${mensagem}`) //Caso não esteja logado, altera o texto de mensagem e redireciona o navegador imediatamente para a tela de login.
        }

        const resultado = await bd.query('SELECT id_categoria, nome FROM categorias'); //o código executa a query SQL para buscar o ID e o nome de todas as categorias cadastradas.
        res.render('categoria', {
            categorias: resultado.rows,
            mensagem: mensagem
        });
    } catch(err){
        res.status(500).send('Error no servidor ao listar categorias.')
    }
});

router.post('/pesquisar', async (req, res) => {
    try{
        const { pesquisa } = req.body;

        const resultado = await bd.query('SELECT id_categoria, nome FROM categorias WHERE nome ILIKE $1', [`%${pesquisa}%`]);

        res.render('categoria', {
            categorias: resultado.rows,
            mensagem: ""
        });
    } catch(err){
        res.status(500).send('Erro no servidor ao pesquisar categoria.')
    }
});

router.get('/nova_categoria', (req, res) =>{
    res.render('nova_categoria');
});

router.post('/cadastro', async (req, res) => {
    const { nome } = req.body;
    try{
        await bd.query('INSERT INTO categorias (Nome) VALUES ($1)',[nome]);
        const mensagem = "Categoria criada com sucesso!";
        res.redirect(`/categorias/listar?mensagem=${mensagem}`)
    } catch(err) {
        console.error(err);
        res.status(500).send('Erro ao cadastrar categoria')
    }
});

//rota para abrir a tela de alteração
router.get('/alterar/:id_categoria', async(req, res) => {
    const { id_categoria } = req.params;
    try {
        const resultado = await bd.query('SELECT * FROM categorias WHERE id_categoria = $1', [id_categoria]);
        if(resultado.rows.length > 0){
            res.render('alterar_categoria', { categoria: resultado.rows [0] });
        } else {
            res.status(404).send('Categoria não encontrada!');
        }
    } catch(err){
        console.error(err);
        res.status(500).send('Erro ao abrir a página de alteração de categoria.')
    }
});

router.post('/alterar/:id_categoria', async(req, res) => {
    const { id_categoria } = req.params;
    const { nome } = req.body;
    try{
        await bd.query('UPDATE categorias SET nome = $1 WHERE id_categoria =  $2', [nome, id_categoria]);
        const mensagem = 'Categoria alterada com sucesso!';
        res.redirect(`/categorias/listar?mensagem=${mensagem}`);
    }catch(err){
        console.error(err);
        res.status(500).send('Erro ao alterar categoria.')
    }
});

router.post('/excluir/:id_categoria', async (req, res) => {
    const { id_categoria } = req.params;
    try {
        await bd.query('DELETE FROM categorias WHERE id_categoria = $1', [id_categoria]);
        const mensagem = 'Categoria excluída com sucesso!';
        res.redirect(`/categorias/listar?mensagem=${mensagem}`);
    }catch(err){
        console.error('Erro ao excluir categoria.', err);
        res.status(500).send('Erro no servidor ao excluir categoria')
    }
});

module.exports = router;