require('dotenv').config();
//import các nguồn cần dùng
const express = require('express'); //commonjs
const configViewEngine = require('./config/viewEngine');
const apiRoutes = require('./routes/api');
const connection = require('./config/database');
const { getHomepage } = require('./controllers/homeController');
const cors = require('cors');
const { graphqlHTTP } = require('express-graphql');
const { cartSchema, cartRoot } = require('./graphql/cartSchema');
const auth = require('./middleware/auth');
const app = express(); //Cấu hình app là express
//cấu hình port, nếu tìm thấy port trong env, không thì trả về 8888
const port = process.env.PORT || 8888;
app.use(cors()); //config cors
app.use(express.json()); // // config req.body chỉ json
app.use(express.urlencoded({ extended: true })) // for form data
configViewEngine(app);//config template engine
//config route cho view ejs
const webAPI = express.Router();
webAPI.get("/", getHomepage);
app.use('/', webAPI);
//khai báo route cho API
app.use('/v1/api/', apiRoutes);
// GraphQL endpoint for cart
app.use('/v1/graphql', auth, graphqlHTTP((req) => ({
    schema: cartSchema,
    rootValue: cartRoot,
    graphiql: true,
    context: { user: req.user }
})));
(async () => {
    try {
        await connection();
    } catch (error) {
        console.log(">>> Error connect to DB: ", error)
        console.log(">>> Starting server without database connection")
    }
    app.listen(port, () => {
        console.log(`Backend Nodejs App listening on port ${port}`)
    })
})()