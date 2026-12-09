import PortfolioPage from "@/components/portfolio/PublicPortfolioRoute";
import { NAV } from "@/components/mobixa/portfolioData";

export function getStaticPaths() {
  return { paths: NAV.map(([section]) => ({ params: { section } })), fallback: false };
}

export function getStaticProps({ params }) {
  return { props: { section: params.section } };
}

export default PortfolioPage;
