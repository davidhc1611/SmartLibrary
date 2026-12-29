import publicAsset from "../utils/publicAsset";
import {
    useAuth
} from "../hooks/useAuth";


function Navbar(){


    const {
        user,
        logout
    } = useAuth();



    return (

        <nav className="navbar">


            <div className="navbar-logo">

                <img className="navbar-logo-mark" src={publicAsset("smartlibrary-mark.svg")} alt="" /> SmartLibrary

            </div>



            <div className="navbar-user">


                {
                    user && (

                        <>

                        <span>

                            Hola,
                            {user.username}

                        </span>


                        <button
                        className="btn"
                        onClick={logout}
                        >

                            Cerrar sesión

                        </button>


                        </>

                    )
                }


            </div>


        </nav>

    );

}


export default Navbar;