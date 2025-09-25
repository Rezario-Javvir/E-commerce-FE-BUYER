import Navbar from '../components/Navbar'
import Banner from '../components/Banner'
import Cards from '../components/Cards'

function Home(){
    return(
        <div className="relative"> 
        <Navbar /> 
        <section className="min-h-screen bg-white pt-16">   
        <Banner/>
          <div className="container mx-auto py-8 gap-5">
            <Cards/>
          </div>
        </section>
      </div>
    )
}

export default Home