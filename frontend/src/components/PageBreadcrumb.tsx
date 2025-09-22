import { Helmet } from 'react-helmet'

type PageTitleProps = {
	subName?: string
	title: string
	children?: any
}

const PageBreadcrumb = ({ title }: PageTitleProps) => {
	return (
		<>
			<Helmet>
				<title>{title} |  Hydroscope Technology</title>
			</Helmet>
		</>
	)
}

export default PageBreadcrumb
