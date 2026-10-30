import { ActionsCard } from "./home/cards/ActionsCard";
import { BalanceCard } from "./home/cards/BalanceCard";
import { UpcomingCard } from "./home/cards/UpcomingCard";
import { RecentCard } from "./home/cards/RecentCard";
import { ProductsCard } from "./home/cards/ProductsCard";

import "./home-view.css";

export function HomeView() {
  return (
    <section className="" id="dashboard-home">
      {/* Main balance card */}
      <BalanceCard />
      {/* Quick actions card */}
      <ActionsCard />
      {/* Upcoming payments card */}
      <UpcomingCard />
      {/* Recent transactions card */}
      <RecentCard />
      {/* Products card */}
      <ProductsCard />
    </section>
  );
}
