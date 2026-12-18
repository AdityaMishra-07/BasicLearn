import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <main>
      <h1>MERN Practice Starter</h1>
      <p>Minimal React (Vite) + Node/Express + MongoDB reference app.</p>

      <ul>
        <li>
          <Link to="/users">/users</Link> — Public user feedback form (Name, Age, Gender, Email, Feedback)
        </li>
        <li>
          <Link to="/admin">/admin</Link> — Protected Admin Dashboard (JWT + bcrypt login, search by name,
          filter by status, sort by date, 10 items per page pagination)
        </li>
        <li>
          <Link to="/admin/login">/admin/login</Link> — Admin Login
        </li>
        <li>
          <Link to="/admin/register">/admin/register</Link> — Admin Sign Up
        </li>
      </ul>
    </main>
  );
}
