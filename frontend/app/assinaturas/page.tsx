import HomeClient from "./home-client";

import { getHomePageData } from "@/services/server/home";

export default async function Home() {
  const data = await getHomePageData();

  return <HomeClient {...data} />;
}
