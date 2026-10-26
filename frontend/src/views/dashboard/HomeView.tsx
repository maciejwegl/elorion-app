import { ActionsCard } from "../../components/dashboard/cards/ActionsCard";
import { BalanceCard } from "../../components/dashboard/cards/BalanceCard";
import { UpcomingCard } from "../../components/dashboard/cards/UpcomingCard";
import { RecentCard } from "../../components/dashboard/cards/RecentCard";
import { ProductsCard } from "../../components/dashboard/cards/ProductsCard";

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
