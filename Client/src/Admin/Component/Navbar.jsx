import style from "./Navbar.module.css";

const Navbar = () => {
  return (
    <header className={style.navbar}>
      <h2 className={style.title}>Dashboard</h2>

      <div className={style.right}>
        <span className={style.admin}>ADMIN</span>
        <img src="/dp.jpg" alt="admin" className={style.avatar} />
      </div>
    </header>
  );
};

export default Navbar;
