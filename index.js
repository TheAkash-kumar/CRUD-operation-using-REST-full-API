const express = require('express'); // to require express
const mysql = require('mysql2'); // requiring my sql package
const methodOverride = require('method-override'); // to use patch and delete request by form which cannot be done directly
let data = '';
const path = require('path');  // to require path
const { v4:uuidv4 } = require('uuid');

const app = express();


app.set('view engine', 'ejs'); // setting view engine to ejs 
app.set('views', path.join(__dirname, 'views')); // setting path of view 

app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public'))); // middleware to serve public file 
app.use(express.urlencoded({expended:true})); //middle ware
app.use(express.json()); // middle ware

const port = 8080; 
app.listen(port, () => {
    console.log(`i am listening on port ${port}`);
});

//for creating my sql connection
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'quora',
  password: 'mysql@123'
});
/*-----------------------------get requests--------------------------------- */

app.get('/posts', (req, res) => {
    try {
        const q = 'SELECT * FROM posts';
        connection.query(q, (err, res) => {
            if (err) {
                console.log('error:', err);
            } else {
                data = res;
            }
        });
    } catch (e) {
        console.log('error-> ', e);
    }

    res.render('index.ejs', {data});
    // console.log(data);
});

app.get('/posts/new', (req, res) => {
    res.render('form.ejs');
});


app.get('/posts/:id', (req, res) => {
    const {id} = req.params;
    const post = data.find((post) => post.id === (id));
    if (post) {
        res.render('post.ejs', {post});
    } else {
        res.send ('post does not exist!')
    }
});

app.get('/posts/:id/edit', (req, res) => {
    const {id} = req.params;
    const post = data.find((post) => post.id === (id));
    res.render('edit.ejs', {post});
});

/*-----------------------------post requests--------------------------------- */

app.post('/posts', (req, res) => {
    const post = req.body;
    post.id = uuidv4();
    const {id, username, content} = post;
    const q = "INSERT INTO posts VALUES (?,?,?)";
    connection.query(q, [id, username, content], (err, res) => {
        if (err) {
            console.log('error - ', err);
        }
    });
    // console.log(post);
    res.redirect('/posts');
});

/*-----------------------------patch requests--------------------------------- */

app.patch('/posts/:id', (req, res) => {
    const {id} = req.params;
    const {content} = req.body;
    try {
        let q = 'UPDATE posts SET content = ? WHERE id = ?';
        connection.query(q, [content, id], (err, res) => {
            if (err) {
                console.log('error:', err);
            }
        });
    } catch (e) {
        console.log('error-> ', e);
    }

    res.redirect('/posts');
});

/*-----------------------------delete requests--------------------------------- */
app.delete('/posts/:id', (req, res) => {
    const {id} = req.params;
    try {
        let q = 'DELETE FROM posts WHERE id = ?';
        connection.query(q, [id], (err, res) => {
            if (err) {
                console.log('error:', err);
            }
        });
    } catch (e) {
        console.log('error-> ', e);
    }
    res.redirect('/posts');


});
