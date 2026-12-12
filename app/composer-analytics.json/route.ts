export const dynamic = "force-static";
export function GET(){
  return Response.json({measurementId:process.env.NEXT_PUBLIC_GA_ID || ""});
}
