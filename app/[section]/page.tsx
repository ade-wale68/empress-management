import Site from '../site';
import {notFound} from 'next/navigation';
export default async function Page({params}:{params:Promise<{section:string}>}){const {section}=await params;if(!['about','services','sourcing','careers','voices','book','admin'].includes(section))notFound();return <Site section={section}/>}
