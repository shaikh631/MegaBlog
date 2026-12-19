import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import authService from '../../services/auth.js'
import { logout } from '../../store/authSlice'

function Logoutbtn() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const handleLogout = async () => {
        setError("");
        try {
            await authService.logout();
        } catch (error) {
            console.error('Logout failed:', error);
            setError(error.message);
        } finally {
            dispatch(logout());
            navigate("/");
        }
    };
  return (
   <>
    <button
      className='inline-bock px-6 py-2 duration-200 hover:bg-blue-100 rounded-full'
      onClick={handleLogout}
    >Logout</button>
    {error && <span className="ml-2 text-sm text-red-600" role="alert">{error}</span>}
   </>
  )
}

export default Logoutbtn