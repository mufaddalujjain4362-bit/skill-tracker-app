import Image from 'next/image';
import todolist from './todolist.jsx';
import { log } from 'console';

export default function Home() {  
  return (
    <>
    <div className= "flex items-center justify-center h-screen">    
      <h1 className = "text-center uppercase font-bold text-3xl">Skill tracker app !!</h1> 
    </div>
    </>
  );

}

 