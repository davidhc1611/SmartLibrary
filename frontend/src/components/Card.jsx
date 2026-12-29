function Card({title, children, icon}){

    return (

        <div className="card">

            {
                icon &&
                <div className="card-icon">
                    {icon}
                </div>
            }


            <h3>
                {title}
            </h3>


            <div className="card-content">

                {children}

            </div>


        </div>

    );

}


export default Card;