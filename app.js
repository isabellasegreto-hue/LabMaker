const express = require('express');
const PgStore = require('connect-pg-simple')(session);
const bd = require('./conexao');

const session = require('express-session');
require('dotenv').config();

const rota_usuario = require('./routes/usuarios'); //importa o arquivo de rotas de usuario
const rota_categoria = require('./routes/categorias');
const rota_produto = require('./routes/produtos');
const rota_movimentacao = require('./routes/movimentacoes');
const rota_painel = require('./routes/painel');
const expressLayouts = require('express-ejs-layouts');

const app = express();
const port = 3000;
app.use(expressLayouts);
app.set('layout', 'layouts/principal');
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('trust proxy', 1);
app.use(session({
store: new PgStore({ pool: bd, tableName: 'session',
pruneSessionInterval: false }),
secret: process.env.SESSION_KEY,
resave: false,
saveUninitialized: false,
cookie: {
maxAge: 900000,
httpOnly: true,
sameSite: 'lax',
secure: process.env.VERCEL === '1'
}
}));
app.use((req, res, next) => {
res.locals.usuarioLogado = req.session.user || null;
next();
});

app.use(
    session({
        secret: process.env.SESSION_KEY,
        resave: false, // nâo salva novamente a sessão se ela não for modificado
        saveUninitialized: false, //não criar sessôes vazias
        cookie: { maxAge: 900000 } //duração do cookie em milisegundos
    })
);

app.use('/produtos', rota_produto);
app.use('/usuarios', rota_usuario);
app.use('/categorias', rota_categoria);
app.use('/movimentacoes', rota_movimentacao);
app.use('/painel', rota_painel);

app.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if(err){
            return res.send('Erro ao encerrar a sessão.')
        }
        res.redirect(`/usuarios/login`)
    })
});

app.get('/', (req, res) => {
    if (req.session.user){
        res.redirect('/painel');
    } else {
        res.render('landing', {
            titulo: "LabMaker"
        });
    }
});

// app.get('/', (req, res) => {
//    res.render('index', { mensagem: '' });
//  });
app.get("/login", (req, res) => res.render("landing", { titulo: "LabMaker" }));

app.get('/', (req, res) => res.render('landing', { layout: false }));

// app.listen(port, () => {
//     console.log(`Servidor executando em: http://localhost:${port}`);
// });
if (!process.env.VERCEL) {
app.listen(port, () => {
console.log(`Servidor executando em: http://localhost:${port}` );
});
}
module.exports = app;