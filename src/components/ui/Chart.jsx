import ReactECharts from 'echarts-for-react'
export default function Chart({option,height=260,onEvents}){
  return <ReactECharts option={option} style={{height}} opts={{renderer:'canvas'}}
    theme={undefined} notMerge lazyUpdate onEvents={onEvents} />
}
