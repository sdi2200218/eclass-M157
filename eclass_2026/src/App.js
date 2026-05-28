import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Container, Grid, Card, CardContent, Button, TextField, Paper, Box, Divider } from '@mui/material';

// 1. Το επάνω μενού (TopBar)
function TopBar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('currentUser'));

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/login');
  };

  return (
    <AppBar position="static" style={{ backgroundColor: '#1976d2' }}>
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>ΕΚΠΑ eclass - Χαρτοφυλάκιο</Typography>
        {user ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body1">{user.name} ({user.am})</Typography>
            <Button color="inherit" onClick={handleLogout} variant="outlined">Εξοδος</Button>
          </Box>
        ) : (
          <Button color="inherit" component={Link} to="/login">Εισοδος</Button>
        )}
      </Toolbar>
    </AppBar>
  );
}

// 2. Σελίδα Σύνδεσης (Login)
function Login() {
  const [am, setAm] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    fetch(`http://localhost:3001/users?am=${am}&password=${password}`)
      .then(res => res.json())
      .then(data => {
        if (data.length > 0) {
          localStorage.setItem('currentUser', JSON.stringify(data[0]));
          navigate('/');
        } else {
          setError('Λάθος ΑΜ ή Κωδικός!');
        }
      });
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="h5" textAlign="center">Σύνδεση</Typography>
        {error && <Typography color="error" textAlign="center">{error}</Typography>}
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <TextField label="Αριθμός Μητρώου (AM)" variant="outlined" value={am} onChange={(e) => setAm(e.target.value)} required />
          <TextField label="Κωδικός" type="password" variant="outlined" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Button type="submit" variant="contained" size="large">Συνδεση</Button>
        </form>
        <Button component={Link} to="/register">Δεν εχεις λογαριασμο; Εγγραφη</Button>
      </Paper>
    </Container>
  );
}

// 3. Σελίδα Εγγραφής (Register)
function Register() {
  const [name, setName] = useState('');
  const [am, setAm] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();
    const newUser = { name, am, password, role: "student" };

    fetch('http://localhost:3001/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser)
    })
      .then(res => res.json())
      .then(() => {
        alert('Η εγγραφή πέτυχε! Τώρα μπορείς να συνδεθείς.');
        navigate('/login');
      });
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="h5" textAlign="center">Νέος Λογαριασμός</Typography>
        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <TextField label="Ονοματεπώνυμο" variant="outlined" value={name} onChange={(e) => setName(e.target.value)} required />
          <TextField label="Αριθμός Μητρώου (AM)" variant="outlined" value={am} onChange={(e) => setAm(e.target.value)} required />
          <TextField label="Κωδικός" type="password" variant="outlined" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Button type="submit" variant="contained" color="success" size="large">Εγγραφη</Button>
        </form>
        <Button component={Link} to="/login">Επιστροφη στη Συνδεση</Button>
      </Paper>
    </Container>
  );
}

// 4. Η Αρχική Σελίδα (Dashboard)
function Dashboard() {
  const [courses, setCourses] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('currentUser')) {
      navigate('/login');
    }

    fetch('http://localhost:3001/courses')
      .then(res => res.json())
      .then(data => Array.isArray(data) ? setCourses(data) : setCourses([]));
  }, [navigate]);

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>Τα Μαθήματά μου</Typography>
      <Grid container spacing={3}>
        {courses.map(course => (
          <Grid item xs={12} sm={6} md={4} key={course.id}>
            <Card elevation={3}>
              <CardContent>
                <Typography variant="h6" color="primary">{course.title}</Typography>
                <Typography color="textSecondary">{course.code}</Typography>
                <Typography variant="body2" sx={{ mt: 1, mb: 2 }}>Καθηγητής: {course.professor}</Typography>
                <Button variant="contained" component={Link} to={`/course/${course.id}`}>Εισοδος</Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

// 5. Η Σελίδα του Μαθήματος - Εδώ έγινε η μεγάλη αλλαγή!
function CoursePage() {
  const { id } = useParams(); // Παίρνουμε το ID από το URL
  const navigate = useNavigate();
  
  const [course, setCourse] = useState(null);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    if (!localStorage.getItem('currentUser')) {
      navigate('/login');
      return;
    }

    // Ζητάμε τα στοιχεία του συγκεκριμένου μαθήματος
    fetch(`http://localhost:3001/courses/${id}`)
      .then(res => res.json())
      .then(data => setCourse(data));

    // Ζητάμε ΜΟΝΟ τις ανακοινώσεις που ανήκουν σε αυτό το μάθημα (?courseId=...)
    fetch(`http://localhost:3001/announcements?courseId=${id}`)
      .then(res => res.json())
      .then(data => Array.isArray(data) ? setAnnouncements(data) : setAnnouncements([]));
  }, [id, navigate]);

  // Όσο περιμένουμε να έρθουν τα δεδομένα από τον server
  if (!course) return <Container sx={{ mt: 4 }}><Typography>Φόρτωση μαθήματος...</Typography></Container>;

  return (
    <Container sx={{ mt: 4 }}>
      {/* Τίτλος Μαθήματος */}
      <Typography variant="h4" color="primary">{course.title}</Typography>
      <Typography variant="h6" color="textSecondary" gutterBottom>
        Κωδικός: {course.code} | Καθηγητής: {course.professor}
      </Typography>
      
      <Divider sx={{ my: 3 }} />

      {/* Ενότητα Ανακοινώσεων */}
      <Typography variant="h5" gutterBottom>Ανακοινώσεις</Typography>
      
      {announcements.length > 0 ? (
        <Grid container spacing={2}>
          {announcements.map(ann => (
            <Grid item xs={12} key={ann.id}>
              <Paper elevation={2} sx={{ p: 2, borderLeft: '5px solid #1976d2' }}>
                <Typography variant="h6">{ann.title}</Typography>
                <Typography variant="body2" color="textSecondary">Ημερομηνία: {ann.date}</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Typography variant="body1" color="textSecondary">
          Δεν υπάρχουν ακόμα ανακοινώσεις για αυτό το μάθημα.
        </Typography>
      )}

      {/* Κουμπί Επιστροφής */}
      <Box sx={{ mt: 4 }}>
        <Button variant="outlined" component={Link} to="/">Επιστροφη στο Χαρτοφυλακιο</Button>
      </Box>
    </Container>
  );
}

// 6. Το κεντρικό App
export default function App() {
  return (
    <Router>
      <TopBar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Dashboard />} />
        <Route path="/course/:id" element={<CoursePage />} />
      </Routes>
    </Router>
  );
}